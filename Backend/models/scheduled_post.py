from mongoengine import Document, StringField, DateTimeField, URLField
from datetime import datetime

class ScheduledPost(Document):
    email = StringField(required=True)
    destination_id = StringField(required=True)
    access_token=StringField(required=True)
    message = StringField(required=True)
    image_url = URLField(null=True)
    scheduled_time = DateTimeField(required=True)
    status = StringField(default='pending', choices=['pending', 'posted', 'failed'])
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'scheduled',
        'indexes': ['email', 'scheduled_time'],
        'ordering': ['-created_at']
    }
