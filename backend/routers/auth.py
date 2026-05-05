from fastapi import APIRouter, HTTPException
from core.database import users_col
from core.security import hash_password, verify_password, create_access_token
from models.schemas import SignupRequest, LoginRequest, AuthResponse, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

def serialize_user(user) -> UserOut:
    return UserOut(id=str(user["_id"]), name=user["name"], email=user["email"], role=user["role"])

@router.post("/signup", response_model=AuthResponse)
async def signup(data: SignupRequest):
    if await users_col.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_doc = {
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "role": data.role.value,
    }
    result = await users_col.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    token = create_access_token({"sub": str(result.inserted_id)})
    return AuthResponse(access_token=token, user=serialize_user(user_doc))

@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest):
    user = await users_col.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=400, detail="Invalid email or password")
    token = create_access_token({"sub": str(user["_id"])})
    return AuthResponse(access_token=token, user=serialize_user(user))
