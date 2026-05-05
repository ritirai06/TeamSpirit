from fastapi import APIRouter, Depends
from core.database import activities_col, users_col
from core.security import get_current_user
from models.schemas import ActivityOut

router = APIRouter(prefix="/activities", tags=["activities"])


@router.get("/", response_model=list[ActivityOut])
async def get_activities(current_user=Depends(get_current_user)):
    docs = await activities_col.find().sort("createdAt", -1).to_list(10)
    result = []
    for d in docs:
        user = await users_col.find_one({"_id": d.get("userId")}) if d.get("userId") else None
        result.append({
            "id": str(d["_id"]),
            "message": d["message"],
            "userId": str(d["userId"]) if d.get("userId") else None,
            "userName": user["name"] if user else "System",
            "projectId": str(d["projectId"]) if d.get("projectId") else None,
            "createdAt": d["createdAt"],
        })
    return result
