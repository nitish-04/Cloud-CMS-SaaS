import os
from supabase import create_client
from dotenv import load_dotenv

load_dotenv(".env.supabase")

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_SERVICE_KEY")

if not url or not key:
    print("Error: SUPABASE_URL or SUPABASE_SERVICE_KEY not found")
    exit(1)

supabase = create_client(url, key)

def sync_metadata():
    print("🚀 Starting User Metadata Hardening Sync...")
    
    # 1. Fetch all users from Auth (Management API)
    # Note: list_users() defaults to 50 users per page. We need to handle pagination if there are more.
    # Given the user has 566 customers but likely fewer staff users, but we should be safe.
    
    all_users = []
    page = 1
    while True:
        # The supabase-py library doesn't have a direct 'page' param in list_users, 
        # but we can use the admin api
        try:
            res = supabase.auth.admin.list_users(page=page, per_page=100)
            if not res:
                break
            
            all_users.extend(res)
            if len(res) < 100:
                break
            page += 1
        except Exception as e:
            print(f"Error fetching users: {str(e)}")
            break

    print(f"Found {len(all_users)} total users in Auth.")

    updated_count = 0
    for user in all_users:
        user_id = user.id
        u_meta = user.user_metadata or {}
        a_meta = user.app_metadata or {}
        
        role = u_meta.get("role")
        tenant_id = u_meta.get("tenant_id")
        
        if role or tenant_id:
            # Check if app_metadata is already in sync
            if a_meta.get("role") == role and a_meta.get("tenant_id") == tenant_id:
                # print(f"User {user.email} already in sync. Skipping.")
                continue
                
            # Update app_metadata
            try:
                supabase.auth.admin.update_user_by_id(
                    user_id,
                    {
                        "app_metadata": {
                            "role": role,
                            "tenant_id": tenant_id
                        }
                    }
                )
                updated_count += 1
                if updated_count % 10 == 0:
                    print(f"Hardened {updated_count} users...")
            except Exception as e:
                print(f"Failed to sync user {user.email}: {str(e)}")

    print(f"✅ Successfully hardened {updated_count} users.")

if __name__ == "__main__":
    sync_metadata()
