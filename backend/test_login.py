import asyncio
from core.database import users_col
from core.security import hash_password, verify_password

async def test():
    # Check if user exists
    user = await users_col.find_one({'email': 'admin@teamspirit.com'})
    
    if not user:
        print('❌ User NOT found in database')
        print('Creating test user...')
        test_hash = hash_password('admin123')
        await users_col.insert_one({
            'name': 'Test Admin',
            'email': 'admin@teamspirit.com',
            'password': test_hash,
            'role': 'Admin'
        })
        user = await users_col.find_one({'email': 'admin@teamspirit.com'})
    
    print(f'✓ User found: {user["email"]}')
    print(f'✓ Stored hash: {user["password"][:50]}...')
    
    # Test password verification
    result = verify_password('admin123', user['password'])
    print(f'✓ Password verify result: {result}')
    
    if not result:
        print('\n❌ Password verification FAILED')
        print('Rehashing password...')
        new_hash = hash_password('admin123')
        await users_col.update_one(
            {'email': 'admin@teamspirit.com'},
            {'$set': {'password': new_hash}}
        )
        print('✓ Password updated. Try login again.')
    else:
        print('\n✅ Everything works! Login should succeed.')

asyncio.run(test())
