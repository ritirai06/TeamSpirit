from fastapi import APIRouter, HTTPException, Depends
from core.database import tasks_col, projects_col, users_col, activities_col
from core.security import get_current_user, require_admin
from models.schemas import TaskCreate, TaskUpdate, TaskOut, DashboardStats
from bson import ObjectId
from datetime import datetime, timedelta

router = APIRouter(prefix="/tasks", tags=["tasks"])


def get_task_health(task: dict) -> str:
    if task.get("status") == "Completed":
        return "On Track"
    due = task.get("dueDate")
    if not due:
        return "On Track"
    now = datetime.utcnow()
    if due < now:
        return "Overdue"
    if due <= now + timedelta(days=2):
        return "At Risk"
    return "On Track"


def is_overdue(task: dict) -> bool:
    due = task.get("dueDate")
    return bool(due and due < datetime.utcnow() and task.get("status") != "Completed")


async def log_activity(message: str, user_id, project_id=None):
    await activities_col.insert_one({
        "message": message,
        "userId": user_id,
        "projectId": project_id,
        "createdAt": datetime.utcnow(),
    })


async def serialize_task(t: dict) -> dict:
    project = await projects_col.find_one({"_id": t.get("projectId")})
    assigned = await users_col.find_one({"_id": t.get("assignedTo")}) if t.get("assignedTo") else None
    return {
        "id": str(t["_id"]),
        "title": t["title"],
        "description": t.get("description", ""),
        "projectId": str(t["projectId"]),
        "projectName": project["name"] if project else "Unknown",
        "assignedTo": str(t["assignedTo"]) if t.get("assignedTo") else None,
        "assignedToName": assigned["name"] if assigned else None,
        "status": t["status"],
        "priority": t.get("priority", "Medium"),
        "health": get_task_health(t),
        "dueDate": t.get("dueDate"),
        "createdAt": t.get("createdAt"),
        "isOverdue": is_overdue(t),
    }


@router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard(current_user=Depends(get_current_user)):
    if current_user["role"] == "Admin":
        tasks = await tasks_col.find().to_list(500)
    else:
        user_projects = await projects_col.find({"members": current_user["_id"]}).to_list(100)
        project_ids = [p["_id"] for p in user_projects]
        tasks = await tasks_col.find({
            "$or": [
                {"assignedTo": current_user["_id"]},
                {"projectId": {"$in": project_ids}},
            ]
        }).to_list(500)

    now = datetime.utcnow()
    total = len(tasks)
    completed = sum(1 for t in tasks if t["status"] == "Completed")
    pending = sum(1 for t in tasks if t["status"] != "Completed")
    overdue = sum(1 for t in tasks if is_overdue(t))
    due_soon = sum(1 for t in tasks if (
        t.get("dueDate") and
        t["status"] != "Completed" and
        now <= t["dueDate"] <= now + timedelta(days=2)
    ))
    return DashboardStats(total=total, completed=completed, pending=pending, overdue=overdue, dueSoon=due_soon)


@router.post("/", response_model=TaskOut)
async def create_task(data: TaskCreate, current_user=Depends(require_admin)):
    try:
        project_oid = ObjectId(data.projectId)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    project = await projects_col.find_one({"_id": project_oid})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    assigned_user = None
    if data.assignedTo:
        assigned_user = await users_col.find_one({"_id": ObjectId(data.assignedTo)})

    doc = {
        "title": data.title,
        "description": data.description,
        "projectId": project_oid,
        "assignedTo": ObjectId(data.assignedTo) if data.assignedTo else None,
        "status": data.status.value,
        "priority": data.priority.value,
        "dueDate": data.dueDate,
        "createdAt": datetime.utcnow(),
    }
    result = await tasks_col.insert_one(doc)
    doc["_id"] = result.inserted_id

    assignee_name = assigned_user["name"] if assigned_user else "Unassigned"
    await log_activity(
        f"Task \"{data.title}\" assigned to {assignee_name} in {project['name']}",
        current_user["_id"],
        project_oid,
    )
    return await serialize_task(doc)


@router.get("/", response_model=list[TaskOut])
async def get_tasks(current_user=Depends(get_current_user)):
    if current_user["role"] == "Admin":
        tasks = await tasks_col.find().to_list(500)
    else:
        user_projects = await projects_col.find({"members": current_user["_id"]}).to_list(100)
        project_ids = [p["_id"] for p in user_projects]
        tasks = await tasks_col.find({
            "$or": [
                {"assignedTo": current_user["_id"]},
                {"projectId": {"$in": project_ids}},
            ]
        }).to_list(500)
    return [await serialize_task(t) for t in tasks]


@router.put("/{task_id}", response_model=TaskOut)
async def update_task(task_id: str, data: TaskUpdate, current_user=Depends(get_current_user)):
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid task ID")
    task = await tasks_col.find_one({"_id": oid})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if current_user["role"] != "Admin":
        if task.get("assignedTo") != current_user["_id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
        if data.status is None:
            raise HTTPException(status_code=403, detail="Members can only update status")
        update_data = {"status": data.status.value}
    else:
        update_data = {k: v for k, v in data.model_dump(exclude_none=True).items()}
        if "status" in update_data and hasattr(update_data["status"], "value"):
            update_data["status"] = update_data["status"].value
        if "priority" in update_data and hasattr(update_data["priority"], "value"):
            update_data["priority"] = update_data["priority"].value
        if "assignedTo" in update_data and update_data["assignedTo"]:
            update_data["assignedTo"] = ObjectId(update_data["assignedTo"])
        if "projectId" in update_data and update_data["projectId"]:
            update_data["projectId"] = ObjectId(update_data["projectId"])

    updated = await tasks_col.find_one_and_update(
        {"_id": oid}, {"$set": update_data}, return_document=True
    )

    if "status" in update_data:
        await log_activity(
            f"Task \"{task['title']}\" status updated to {update_data['status']}",
            current_user["_id"],
            task.get("projectId"),
        )

    return await serialize_task(updated)
