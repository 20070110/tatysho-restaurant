# Auth Testing Playbook (Emergent Google Auth)

## Step 1: Create Test User & Session
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'tatysho.rest@gmail.com',
  name: 'Admin Test',
  picture: 'https://via.placeholder.com/150',
  is_admin: true,
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
"
```

## Step 2: Backend tests
```
curl -X GET "$BACKEND/api/auth/me" -H "Authorization: Bearer $TOKEN"
curl -X GET "$BACKEND/api/admin/bookings" -H "Authorization: Bearer $TOKEN"
```

## Step 3: Browser
Set session_token cookie before navigating to /admin.
