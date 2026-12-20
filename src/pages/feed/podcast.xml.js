import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

async function getFileSize(url) {
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    const contentLength = response.headers.get('content-length');
    return contentLength ? parseInt(contentLength, 10) : 0;
  } catch {
    return 0;
  }
}

export async function GET() {
  const episodes = await getCollection('episodes');
  const siteUrl = 'https://tiptaptip.com';

  const items = (
    await Promise.all(
      episodes
        .filter(e => e.data.title && e.data.date && e.data.podcast_file)
        .map(async e => {
          const num = e.id.match(/(\d+)/)?.[1] || '';
          const description = e.data.description?.trim();
          const length = await getFileSize(e.data.podcast_file);
          return {
            title: `Ep. ${num}: ${e.data.title}`,
            pubDate: new Date(e.data.date),
            ...(description ? { description } : {}),
            link: `${siteUrl}/episodes/${e.id}/`,
            enclosure: {
              url: e.data.podcast_file,
              length: length || 0,
              type: 'audio/mpeg',
            },
          };
        })
    )
  )
    .sort((a, b) => {
      const dateA = new Date(a.pubDate).valueOf();
      const dateB = new Date(b.pubDate).valueOf();
      if (isNaN(dateA)) return 1;
      if (isNaN(dateB)) return -1;
      return dateB - dateA;
    })
    .slice(0, 100);

  return rss({
    title: 'Tip Tap Tip Podcast',
    description: 'A podcast about technology, geek culture, and Eurovision.',
    site: siteUrl,
    items,
    xmlns: {
      itunes: 'http://www.itunes.com/dtds/podcast-1.0.dtd',
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: `
      <language>en-us</language>
      <atom:link href="https://tiptaptip.com/feed/podcast.xml" rel="self" type="application/rss+xml" />
      <itunes:author>Eric &amp; Rachelle</itunes:author>
      <itunes:summary>A podcast about technology, geek culture, and Eurovision.</itunes:summary>
      <itunes:type>episodic</itunes:type>
      <itunes:owner>
        <itunes:name>Tip Tap Tip</itunes:name>
        <itunes:email>hello@tiptaptip.com</itunes:email>
      </itunes:owner>
      <itunes:explicit>yes</itunes:explicit>
      <itunes:image href="https://tiptaptip.com/images/canadavision.jpg" />
      <itunes:category text="Comedy" />
      <itunes:category text="Technology" />
      <itunes:category text="Society &amp; Culture" />
    `,
  });
}
