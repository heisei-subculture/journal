"""Attach source-provided Open Graph preview images; keep files at the source."""
import re
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlsplit
from store import locked, read, save, build

SHARED_TFM_IMAGES = {'/song/img/og.jpg', '/wonderfuljourney/img/share.jpg'}

def is_tfm(url):
    return url.hostname in {'tfm.co.jp', 'www.tfm.co.jp'}

def shared_tfm_image(address):
    url = urlsplit(address or '')
    return is_tfm(url) and url.path in SHARED_TFM_IMAGES

class Preview(HTMLParser):
    def __init__(self):
        super().__init__()
        self.image = None
        self.guest_photo = None
        self.in_title = False
        self.title = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title':
            self.in_title = True
        if tag == 'meta' and attrs.get('property', attrs.get('name')) == 'og:image' and not self.image:
            self.image = attrs.get('content')
        if tag == 'img' and not self.guest_photo:
            src = attrs.get('src') or ''
            if re.search(r'/passenger/guest[0-9]+p1[.](?:jpe?g|webp|png)$', urlsplit(src).path, re.I):
                self.guest_photo = src

    def handle_data(self, data):
        if self.in_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def apply(self, post):
        page = urlsplit(post['source_url'])
        image = urljoin(post['source_url'], self.image) if self.image else None
        if is_tfm(page) and (not image or shared_tfm_image(image)):
            image = None
            if page.path.startswith('/song/'):
                headline = self.title.partition('|')[0].strip()
                song = re.search(r'「([^」]+)」\s*(.+)$', headline)
                if song:
                    post['radio_song'] = {'track': song[1].strip(), 'artist': song[2].strip()}
            elif page.path.startswith('/wonderfuljourney/') and self.guest_photo:
                image = urljoin(post['source_url'], self.guest_photo)
        if image:
            url = urlsplit(image)
            if url.scheme == 'https' and url.hostname and not url.username and not url.password:
                post['image_url'] = image
                post.pop('radio_song', None)

def enrich(document):
    for post in document['posts']:
        if post['type'] != 'news':
            continue
        if shared_tfm_image(post.get('image_url')):
            post.pop('image_url')
        if post.get('image_url') or post.get('radio_song'):
            continue
        try:
            request = Request(post['source_url'], headers={'User-Agent': 'Mozilla/5.0'})
            with urlopen(request, timeout=15) as response:
                parser = Preview()
                parser.feed(response.read(3_000_000).decode('utf-8', errors='replace'))
            parser.apply(post)
        except Exception as error:
            print('Image unavailable:', post['id'], type(error).__name__)
    return document

if __name__ == '__main__':
    with locked():
        save(enrich(read()))
        build()
