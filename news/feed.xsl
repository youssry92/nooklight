<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat"/>
  <xsl:template match="/rss/channel">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title>Nooklight news feed</title>
        <link rel="icon" href="/img/icon.png"/>
        <link rel="stylesheet" href="/css/site.css"/>
        <style>
          .feed { padding: 60px 0 100px; } .feed .wrap { max-width: 760px; }
          .feed h1 { font-size: clamp(36px, 5vw, 56px); }
          .feed .how { margin-top: 18px; padding: 18px 22px; border-radius: 18px; background: var(--dusk); border: 2px solid rgba(255,243,220,.18); }
          .feed code { font-size: 17px; color: var(--lamp); word-break: break-all; }
          .feed ul { list-style: none; padding: 0; margin: 40px 0 0; display: grid; gap: 28px; }
          .feed h2 { font-size: 26px; } .feed h2 a { color: var(--cream); text-decoration: none; } .feed h2 a:hover { color: var(--lamp); }
          .feed .meta { color: var(--muted); font-size: 16px; margin-top: 4px; } .feed .sum { margin-top: 8px; color: var(--muted); }
        </style>
      </head>
      <body>
        <header class="top"><div class="wrap">
          <a class="brand" href="/"><img src="/img/mark.svg" alt=""/><span>nook<b>light</b></span></a>
          <nav aria-label="Main"><a href="/hide-and-seek/">Hide &amp; Seek</a><a href="/sous-chef/">Sous Chef</a><a href="/news/">News</a></nav>
        </div></header>
        <main class="feed"><div class="wrap">
          <h1>Nooklight news feed</h1>
          <p class="how">This is an RSS feed for news readers. To follow it, copy this address into your reader: <code><xsl:value-of select="atom:link/@href" xmlns:atom="http://www.w3.org/2005/Atom"/></code>. Prefer to read here? <a href="/news/">Go to the news page</a>.</p>
          <ul>
            <xsl:for-each select="item">
              <li>
                <h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
                <p class="meta"><xsl:value-of select="substring(pubDate, 6, 11)"/></p>
                <p class="sum"><xsl:value-of select="description"/></p>
              </li>
            </xsl:for-each>
          </ul>
        </div></main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
