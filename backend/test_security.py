import pytest
from fastapi.testclient import TestClient
from main import app
from unittest.mock import patch, MagicMock
from uuid import uuid4

client = TestClient(app)

def test_get_customers_leak_protection():
    """
    Test that a non-admin user with no tenant_id cannot see all customers.
    """
    # Mock user with no tenant_id and role 'worker'
    mock_user = MagicMock()
    mock_user.id = uuid4()
    mock_user.role = "worker"
    mock_user.tenant_id = None
    mock_user.email = "test@example.com"

    with patch("routers.customers.get_current_user", return_value=mock_user):
        response = client.get("/api/v1/customers/")
        assert response.status_code == 200
        assert response.json() == [] # Should return empty list, not all customers

def test_get_customers_admin_access():
    """
    Test that an admin CAN see customers even with no tenant_id specified (if allowed).
    """
    mock_user = MagicMock()
    mock_user.id = uuid4()
    mock_user.role = "admin"
    mock_user.tenant_id = None

    # Mock Supabase response
    mock_supabase_res = MagicMock()
    mock_supabase_res.data = [{"id": 1, "full_name": "Ghost Customer"}]

    with patch("routers.customers.get_current_user", return_value=mock_user):
        with patch("routers.customers.supabase_service") as mock_supabase:
            mock_supabase.table().select().order().range().execute.return_value = mock_supabase_res
            
            response = client.get("/api/v1/customers/")
            assert response.status_code == 200
            assert len(response.json()) > 0
