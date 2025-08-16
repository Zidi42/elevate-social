from datetime import datetime

class Post:
    def __init__(self, title, content, scheduled_time, status='scheduled', created_at=None, updated_at=None):
        self.title = title
        self.content = content
        self.scheduled_time = scheduled_time
        self.status = status
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()

    def to_dict(self):
        return {
            'title': self.title,
            'content': self.content,
            'scheduled_time': self.scheduled_time,
            'status': self.status,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
