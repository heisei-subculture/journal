import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'pipeline'))
from images import Preview


class PreviewTests(unittest.TestCase):
    def preview(self, path, image, body):
        post = {'source_url': 'https://www.tfm.co.jp/' + path}
        parser = Preview()
        parser.feed('<meta property="og:image" content="' + image + '">' + body)
        parser.apply(post)
        return post

    def test_song_uses_track_and_artist_with_shared_art(self):
        post = self.preview('song/smartphone/archive/123', '/song/img/og.jpg?v=2',
                            '<title>5月 O.A.「 白いカイト 」My Little Lover | TOKYO FM</title>')
        self.assertNotIn('image_url', post)
        self.assertEqual(post['radio_song'], {'track': '白いカイト', 'artist': 'My Little Lover'})

    def test_guest_photo_beats_shared_banner(self):
        post = self.preview('wonderfuljourney/20210925.html', 'img/share.jpg',
                            '<img src="img/header.png"><img src="img/passenger/guest052p1.jpg">')
        self.assertEqual(post['image_url'],
                         'https://www.tfm.co.jp/wonderfuljourney/img/passenger/guest052p1.jpg')

    def test_article_specific_preview_is_preserved(self):
        post = self.preview('song/archive/42', '/song/42.jpg', '<title>回顧</title>')
        self.assertEqual(post['image_url'], 'https://www.tfm.co.jp/song/42.jpg')
