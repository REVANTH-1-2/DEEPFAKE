import os
import sys
import unittest
from unittest.mock import MagicMock

# Add backend app directory to sys.path to enable imports
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app.core.security import get_password_hash, verify_password, create_access_token, decode_token
from app.ai.pipeline import pipeline

class TestDeepShieldBackend(unittest.TestCase):
    def test_password_security(self):
        password = "supersecretpassword123"
        hashed = get_password_hash(password)
        self.assertNotEqual(password, hashed)
        self.assertTrue(verify_password(password, hashed))
        self.assertFalse(verify_password("wrongpassword", hashed))

    def test_jwt_token_auth(self):
        user_id = "12345678-1234-1234-1234-123456789abc"
        token = create_access_token(user_id)
        self.assertTrue(isinstance(token, str))
        
        decoded = decode_token(token)
        self.assertEqual(decoded.get("sub"), user_id)
        self.assertEqual(decoded.get("type"), "access")

    def test_face_detector_load(self):
        # Verify Haar Cascades face detector loaded correctly
        self.assertIsNotNone(pipeline.face_cascade)
        self.assertFalse(pipeline.face_cascade.empty())

if __name__ == "__main__":
    unittest.main()
