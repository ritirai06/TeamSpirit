import asyncio
from core.database import users_col, projects_col, tasks_col, activities_col
from core.security import hash_password
from datetime import datetime, timedelta

async def seed():
    await users_col.delete_many({})
    await projects_col.delete_many({})
    await tasks_col.delete_many({})
    await activities_col.delete_many({})

    now = datetime.utcnow()

    # ── Users ──────────────────────────────────────────────
    admin = await users_col.insert_one({
        "name": "Riti Rai",
        "email": "admin@teamspirit.com",
        "password": hash_password("admin123"),
        "role": "Admin",
    })
    riya = await users_col.insert_one({
        "name": "Riya Verma",
        "email": "riya@teamspirit.com",
        "password": hash_password("member123"),
        "role": "Member",
    })
    rahul = await users_col.insert_one({
        "name": "Rahul Singh",
        "email": "rahul@teamspirit.com",
        "password": hash_password("member123"),
        "role": "Member",
    })
    sneha = await users_col.insert_one({
        "name": "Sneha Patel",
        "email": "sneha@teamspirit.com",
        "password": hash_password("member123"),
        "role": "Member",
    })
    arjun = await users_col.insert_one({
        "name": "Arjun Mehta",
        "email": "arjun@teamspirit.com",
        "password": hash_password("member123"),
        "role": "Member",
    })

    # ── Projects ───────────────────────────────────────────
    proj1 = await projects_col.insert_one({
        "name": "E-commerce Admin Dashboard",
        "description": "Build a full-featured admin panel for managing products, orders, and customers",
        "createdBy": admin.inserted_id,
        "members": [riya.inserted_id, rahul.inserted_id, sneha.inserted_id],
        "createdAt": now - timedelta(days=20),
    })
    proj2 = await projects_col.insert_one({
        "name": "College ERP System",
        "description": "Centralized ERP for managing student records, attendance, and fee payments",
        "createdBy": admin.inserted_id,
        "members": [rahul.inserted_id, arjun.inserted_id],
        "createdAt": now - timedelta(days=15),
    })
    proj3 = await projects_col.insert_one({
        "name": "Healthcare Appointment Platform",
        "description": "Online platform for booking doctor appointments and managing patient records",
        "createdBy": admin.inserted_id,
        "members": [sneha.inserted_id, riya.inserted_id, arjun.inserted_id],
        "createdAt": now - timedelta(days=10),
    })
    proj4 = await projects_col.insert_one({
        "name": "AI Resume Analyzer",
        "description": "ML-powered tool to parse resumes and match candidates with job descriptions",
        "createdBy": admin.inserted_id,
        "members": [arjun.inserted_id, rahul.inserted_id],
        "createdAt": now - timedelta(days=5),
    })

    # ── Tasks ──────────────────────────────────────────────
    await tasks_col.insert_many([

        # E-commerce Admin Dashboard
        {
            "title": "Design login and dashboard UI",
            "description": "Create Figma wireframes for admin login and main dashboard screens",
            "projectId": proj1.inserted_id,
            "assignedTo": riya.inserted_id,
            "status": "Completed",
            "priority": "High",
            "dueDate": now - timedelta(days=12),
            "createdAt": now - timedelta(days=18),
        },
        {
            "title": "Implement JWT authentication",
            "description": "Setup FastAPI JWT auth with role-based access for admin and staff",
            "projectId": proj1.inserted_id,
            "assignedTo": rahul.inserted_id,
            "status": "Completed",
            "priority": "High",
            "dueDate": now - timedelta(days=8),
            "createdAt": now - timedelta(days=16),
        },
        {
            "title": "Build product management module",
            "description": "CRUD APIs for products with image upload and category filtering",
            "projectId": proj1.inserted_id,
            "assignedTo": sneha.inserted_id,
            "status": "In Progress",
            "priority": "High",
            "dueDate": now + timedelta(days=2),
            "createdAt": now - timedelta(days=10),
        },
        {
            "title": "Integrate payment gateway",
            "description": "Add Razorpay integration for order payments and refund handling",
            "projectId": proj1.inserted_id,
            "assignedTo": rahul.inserted_id,
            "status": "Pending",
            "priority": "Medium",
            "dueDate": now - timedelta(days=1),  # overdue
            "createdAt": now - timedelta(days=7),
        },
        {
            "title": "Deploy backend on Railway",
            "description": "Configure Railway deployment with environment variables and MongoDB Atlas",
            "projectId": proj1.inserted_id,
            "assignedTo": riya.inserted_id,
            "status": "Pending",
            "priority": "Medium",
            "dueDate": now + timedelta(days=5),
            "createdAt": now - timedelta(days=5),
        },

        # College ERP System
        {
            "title": "Setup database schema",
            "description": "Design MongoDB collections for students, courses, faculty, and fees",
            "projectId": proj2.inserted_id,
            "assignedTo": rahul.inserted_id,
            "status": "Completed",
            "priority": "High",
            "dueDate": now - timedelta(days=10),
            "createdAt": now - timedelta(days=14),
        },
        {
            "title": "Build student registration API",
            "description": "REST API for student onboarding with email verification",
            "projectId": proj2.inserted_id,
            "assignedTo": arjun.inserted_id,
            "status": "In Progress",
            "priority": "High",
            "dueDate": now + timedelta(days=1),
            "createdAt": now - timedelta(days=9),
        },
        {
            "title": "Attendance tracking module",
            "description": "Daily attendance marking with monthly report generation",
            "projectId": proj2.inserted_id,
            "assignedTo": rahul.inserted_id,
            "status": "Pending",
            "priority": "Medium",
            "dueDate": now - timedelta(days=2),  # overdue
            "createdAt": now - timedelta(days=6),
        },
        {
            "title": "Fix API validation issues",
            "description": "Resolve Pydantic validation errors on student update endpoint",
            "projectId": proj2.inserted_id,
            "assignedTo": arjun.inserted_id,
            "status": "Pending",
            "priority": "Low",
            "dueDate": now + timedelta(days=3),
            "createdAt": now - timedelta(days=4),
        },

        # Healthcare Appointment Platform
        {
            "title": "Doctor profile management",
            "description": "API and UI for doctors to manage availability and specializations",
            "projectId": proj3.inserted_id,
            "assignedTo": sneha.inserted_id,
            "status": "Completed",
            "priority": "High",
            "dueDate": now - timedelta(days=6),
            "createdAt": now - timedelta(days=9),
        },
        {
            "title": "Appointment booking flow",
            "description": "Patient-facing UI to search doctors and book time slots",
            "projectId": proj3.inserted_id,
            "assignedTo": riya.inserted_id,
            "status": "In Progress",
            "priority": "High",
            "dueDate": now + timedelta(days=2),
            "createdAt": now - timedelta(days=7),
        },
        {
            "title": "SMS notification on booking",
            "description": "Integrate Twilio to send confirmation SMS after appointment booking",
            "projectId": proj3.inserted_id,
            "assignedTo": arjun.inserted_id,
            "status": "Pending",
            "priority": "Low",
            "dueDate": now + timedelta(days=8),
            "createdAt": now - timedelta(days=3),
        },

        # AI Resume Analyzer
        {
            "title": "Resume parsing with spaCy",
            "description": "Extract name, skills, education, and experience from PDF resumes",
            "projectId": proj4.inserted_id,
            "assignedTo": arjun.inserted_id,
            "status": "In Progress",
            "priority": "High",
            "dueDate": now + timedelta(days=4),
            "createdAt": now - timedelta(days=4),
        },
        {
            "title": "Job description matching algorithm",
            "description": "Cosine similarity model to score resume-JD match percentage",
            "projectId": proj4.inserted_id,
            "assignedTo": rahul.inserted_id,
            "status": "Pending",
            "priority": "High",
            "dueDate": now + timedelta(days=7),
            "createdAt": now - timedelta(days=3),
        },
        {
            "title": "Build result dashboard UI",
            "description": "React UI to display match score, skill gaps, and recommendations",
            "projectId": proj4.inserted_id,
            "assignedTo": arjun.inserted_id,
            "status": "Pending",
            "priority": "Medium",
            "dueDate": now + timedelta(days=10),
            "createdAt": now - timedelta(days=2),
        },
    ])

    # ── Activity Logs ──────────────────────────────────────
    await activities_col.insert_many([
        {
            "message": "Riti created project 'E-commerce Admin Dashboard'",
            "userId": admin.inserted_id,
            "projectId": proj1.inserted_id,
            "createdAt": now - timedelta(days=20),
        },
        {
            "message": "Riti created project 'College ERP System'",
            "userId": admin.inserted_id,
            "projectId": proj2.inserted_id,
            "createdAt": now - timedelta(days=15),
        },
        {
            "message": "Riya Verma updated task 'Design login and dashboard UI' to Completed",
            "userId": riya.inserted_id,
            "projectId": proj1.inserted_id,
            "createdAt": now - timedelta(days=12),
        },
        {
            "message": "Rahul Singh updated task 'Implement JWT authentication' to Completed",
            "userId": rahul.inserted_id,
            "projectId": proj1.inserted_id,
            "createdAt": now - timedelta(days=8),
        },
        {
            "message": "Riti created project 'Healthcare Appointment Platform'",
            "userId": admin.inserted_id,
            "projectId": proj3.inserted_id,
            "createdAt": now - timedelta(days=10),
        },
        {
            "message": "Sneha Patel updated task 'Doctor profile management' to Completed",
            "userId": sneha.inserted_id,
            "projectId": proj3.inserted_id,
            "createdAt": now - timedelta(days=6),
        },
        {
            "message": "Riti created project 'AI Resume Analyzer'",
            "userId": admin.inserted_id,
            "projectId": proj4.inserted_id,
            "createdAt": now - timedelta(days=5),
        },
        {
            "message": "Arjun Mehta was assigned task 'Resume parsing with spaCy'",
            "userId": arjun.inserted_id,
            "projectId": proj4.inserted_id,
            "createdAt": now - timedelta(days=4),
        },
        {
            "message": "Rahul Singh was assigned task 'Attendance tracking module'",
            "userId": rahul.inserted_id,
            "projectId": proj2.inserted_id,
            "createdAt": now - timedelta(days=3),
        },
        {
            "message": "Riya Verma started working on 'Appointment booking flow'",
            "userId": riya.inserted_id,
            "projectId": proj3.inserted_id,
            "createdAt": now - timedelta(hours=5),
        },
    ])

    print("Seed data inserted successfully!")
    print("Admin:  admin@teamspirit.com / admin123")
    print("Member: riya@teamspirit.com / member123")
    print("Member: rahul@teamspirit.com / member123")
    print("Member: sneha@teamspirit.com / member123")
    print("Member: arjun@teamspirit.com / member123")

if __name__ == "__main__":
    asyncio.run(seed())
