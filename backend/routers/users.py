from fastapi import APIRouter, Depends
from core.database import users_col
from core.security import get_current_user, require_admin
from bson import ObjectId

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/")
async def get_all_users(current_user=Depends(require_admin)):
    users = await users_col.find().to_list(200)
    return [{"id": str(u["_id"]), "name": u["name"], "email": u["email"], "role": u["role"]} for u in users]

@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    return {"id": str(current_user["_id"]), "name": current_user["name"], "email": current_user["email"], "role": current_user["role"]}
