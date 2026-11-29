# Podcast-BR-preview
BRIDGE RADIO AI STUDIO 3.0 preview and corresponding source

## AI STUDIO 3.0 acceptance package

`site/` contains the 44 unmodified files from Podcast-BR CI run 46247152918 (audit artifact 15304142077, same contents as Pages artifact 15304815803) at revision 956c0d46afcd07aa9d48e67cae3e5511edd58b38. `app.sha256` records the original files. Four preview-only files provide the iPhone diagnostic, the MP3/MP4 page, its script, and the upstream revision marker.

[MP3/MP4 test](https://west-takayama.github.io/Podcast-BR-preview/iphone-mp4-test.html) uses synthetic audio and the official worker and video module. It does not launch the full Studio, access account settings, or import history. The full app and production share a browser origin on github.io. For testing the full preview app, use a private Safari session without production credentials or data.
