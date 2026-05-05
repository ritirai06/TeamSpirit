from fastapi import APIRouter, HTTPException, Depends
from core.database import projects_col, users_col, activities_col
from core.security import get_current_user, require_admin
from models.schemas import ProjectCreate, ProjectOut, MembersUpdate
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/projects", tags=["projects"])

async def serialize_project(p) -> dict:
    creator = await users_col.find_one({"_id": p["createdBy"]})
    members = []
    for mid in p.get("members", []):
        u = await users_col.find_one({"_id": mid})
        if u:
            members.append({"id": str(u["_id"]), "name": u["name"], "email": u["email"], "role": u["role"]})
    return {
        "id": str(p["_id"]),
        "name": p["name"],
        "description": p.get("description", ""),
        "createdBy": str(p["createdBy"]),
        "createdByName": creator["name"] if creator else "Unknown",
        "members": members,
        "createdAt": p.get("createdAt"),
    }

@router.post("/", response_model=ProjectOut)
async def create_project(data: ProjectCreate, current_user=Depends(require_admin)):
    member_ids = []
    for mid in data.members:
        try:
            member_ids.append(ObjectId(mid))
        except Exception:
            pass
    doc = {
        "name": data.name,
        "description": data.description,
        "createdBy": current_user["_id"],
        "members": member_ids,
        "createdAt": datetime.utcnow(),
    }
    result = await projects_col.insert_one(doc)
    doc["_id"] = result.inserted_id
    await activities_col.insert_one({
        "message": f'Project "{data.name}" was created',
        "userId": current_user["_id"],
        "projectId": result.inserted_id,
        "createdAt": datetime.utcnow(),
    })
    return await serialize_project(doc)

@router.get("/", response_model=list[ProjectOut])
async def get_projects(current_user=Depends(get_current_user)):
    query = {} if current_user["role"] == "Admin" else {"members": current_user["_id"]}
    projects = await projects_col.find(query).to_list(100)
    return [await serialize_project(p) for p in projects]

@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(project_id: str, current_user=Depends(get_current_user)):
    try:
        oid = ObjectId(project_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    p = await projects_col.find_one({"_id": oid})
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    if current_user["role"] != "Admin" and current_user["_id"] not in p.get("members", []):
        raise HTTPException(status_code=403, detail="Access denied")
    return await serialize_project(p)

@router.put("/{project_id}/members", response_model=ProjectOut)
async def update_members(project_id: str, data: MembersUpdate, current_user=Depends(require_admin)):
    try:
        oid = ObjectId(project_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    member_ids = [ObjectId(mid) for mid in data.members]
    p = await projects_col.find_one_and_update(
        {"_id": oid},
        {"$set": {"members": member_ids}},
        return_document=True,
    )
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return await serialize_project(p)
