# social.py
from pymongo import MongoClient
from datetime import datetime
import os
import requests
from typing import List, Dict, Optional

class SocialMediaManager:
    def __init__(self):
        self.client = MongoClient(os.getenv('MONGO_URI', 'mongodb://localhost:27017/'))
        self.db = self.client['social_media_manager']
        
        # Create indexes
        self.db.users.create_index('email', unique=True)
        self.db.scheduled_posts.create_index([('email', 1), ('status', 1)])
        self.db.scheduled_posts.create_index('scheduled_time')

    def get_or_create_user(self, email: str, access_token: Optional[str] = None) -> Dict:
        user = self.db.users.find_one({'email': email})
        if not user:
            user = {
                'email': email,
                'access_token': access_token,
                'created_at': datetime.utcnow(),
                'updated_at': datetime.utcnow(),
                'pages': [],
                'instagram_accounts': []
            }
            self.db.users.insert_one(user)
        return user

    def update_token(self, email: str, access_token: str) -> None:
        self.db.users.update_one(
            {'email': email},
            {'$set': {
                'access_token': access_token,
                'updated_at': datetime.utcnow()
            }}
        )

    def save_user_pages(self, email: str, pages: List[Dict]) -> None:
        self.db.users.update_one(
            {'email': email},
            {'$set': {
                'pages': pages,
                'updated_at': datetime.utcnow()
            }}
        )

    def save_instagram_accounts(self, email: str, accounts: List[Dict]) -> None:
        self.db.users.update_one(
            {'email': email},
            {'$set': {
                'instagram_accounts': accounts,
                'updated_at': datetime.utcnow()
            }}
        )

    def get_user_data(self, email: str) -> Optional[Dict]:
        return self.db.users.find_one({'email': email})

    def get_facebook_pages(self, access_token: str) -> List[Dict]:
        pages_url = f"https://graph.facebook.com/v18.0/me/accounts"
        response = requests.get(pages_url, params={'access_token': access_token}, timeout=10)
        response.raise_for_status()
        
        return [
            {'id': page['id'], 'name': page['name'], 'access_token': page['access_token']}
            for page in response.json().get('data', [])
        ]

    def get_instagram_accounts(self, pages: List[Dict]) -> List[Dict]:
        instagrams = []
        for page in pages:
            ig_url = f"https://graph.facebook.com/v18.0/{page['id']}"
            params = {
                'fields': 'instagram_business_account',
                'access_token': page['access_token']
            }
            response = requests.get(ig_url, params=params, timeout=10)
            ig_data = response.json()
            
            if ig_data.get('instagram_business_account'):
                instagrams.append({
                    'id': ig_data['instagram_business_account']['id'],
                    'name': page['name'],
                    'access_token': page['access_token']
                })
        return instagrams

    def create_social_post(self, email: str, destination_id: str, message: str, image_url: Optional[str] = None) -> Dict:
        user = self.get_user_data(email)
        if not user:
            raise ValueError('User not found')
        
        if destination_id.startswith('page_'):
            return self._post_to_facebook(user, destination_id, message, image_url)
        elif destination_id.startswith('ig_'):
            return self._post_to_instagram(user, destination_id, message, image_url)
        else:
            raise ValueError('Invalid destination ID')

    def _post_to_facebook(self, user: Dict, destination_id: str, message: str, image_url: Optional[str]) -> Dict:
        page_id = destination_id.split('_')[1]
        access_token = next(
            (p['access_token'] for p in user['pages'] if p['id'] == page_id),
            user['access_token']
        )
        
        post_data = {'message': message, 'access_token': access_token}
        if image_url:
            post_data['url'] = image_url
        
        response = requests.post(
            f"https://graph.facebook.com/v18.0/{page_id}/feed",
            data=post_data,
            timeout=10
        )
        result = response.json()
        
        if not result.get('id'):
            raise ValueError(f'Failed to post to Facebook: {result}')
        
        return {
            'success': True,
            'post_id': result['id'],
            'platform': 'facebook'
        }

    def _post_to_instagram(self, user: Dict, destination_id: str, message: str, image_url: Optional[str]) -> Dict:
        if not image_url:
            raise ValueError('Image URL is required for Instagram posts')
            
        ig_user_id = destination_id.split('_')[1]
        access_token = next(
            (ig['access_token'] for ig in user['instagram_accounts'] if ig['id'] == ig_user_id),
            user['access_token']
        )
        
        # Create media container
        media_response = requests.post(
            f"https://graph.facebook.com/v18.0/{ig_user_id}/media",
            data={
                'image_url': image_url,
                'caption': message,
                'access_token': access_token
            },
            timeout=10
        )
        media_data = media_response.json()
        
        if not media_data.get('id'):
            raise ValueError(f'Failed to create Instagram media: {media_data}')
        
        # Publish media
        publish_response = requests.post(
            f"https://graph.facebook.com/v18.0/{ig_user_id}/media_publish",
            data={
                'creation_id': media_data['id'],
                'access_token': access_token
            },
            timeout=10
        )
        publish_data = publish_response.json()
        
        if not publish_data.get('id'):
            raise ValueError(f'Failed to publish to Instagram: {publish_data}')
        
        return {
            'success': True,
            'post_id': publish_data['id'],
            'platform': 'instagram'
        }

    def schedule_post(self, post_data: Dict) -> None:
        self.db.scheduled_posts.insert_one(post_data)