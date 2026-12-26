import os
import sys
import threading
import unittest
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from server import make_server


class ServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = make_server("127.0.0.1", 0)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def fetch(self, path):
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}{path}", timeout=5) as r:
            return r.status, r.read().decode("utf-8", "replace")

    def test_index_serves_game(self):
        status, body = self.fetch("/")
        self.assertEqual(status, 200)
        self.assertIn("Aura Arena", body)
        self.assertIn("game-core.js", body)

    def test_assets_served(self):
        for path in ("/styles.css", "/app.js", "/game-core.js"):
            status, _ = self.fetch(path)
            self.assertEqual(status, 200, path)

    def test_no_secrets_in_static(self):
        static = os.path.join(os.path.dirname(__file__), "..", "static")
        for name in os.listdir(static):
            with open(os.path.join(static, name), encoding="utf-8") as f:
                text = f.read().lower()
            for marker in ("api_key", "apikey", "secret", "password", "bearer "):
                self.assertNotIn(marker, text, f"{marker} in {name}")


if __name__ == "__main__":
    unittest.main()
