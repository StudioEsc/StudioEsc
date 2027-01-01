# StudioESC サイト

HTMLは `site-src/build.mjs` が書き出している。HTMLを直接直しても、次の書き出しで消える。

    node site-src/build.mjs

| 変えたいもの | 場所 |
|---|---|
| ページの文章、料金、制作の流れ | `site-src/build.mjs` |
| よくある質問 | `site-src/faq.json`（ページ、抜粋、構造化データに同時に反映） |
| 制作実績 | `site-src/works.json` |
| コラム | `site-src/column/` に `.md` を1つ足す。`draft: true` と書くと公開されない |
| 見た目、動き | `studioesc-site/assets/` |
| 相談フォームの受け取り設定 | `studioesc-site/assets/contact.js` |
| GAの測定ID | `studioesc-site/assets/ga.js` |
| 編集サンプルの音源 | `studioesc-site/assets/samples.js` |

制作実績の形。`permission` が `true` でないと書き出しが止まる。1件でも入ると、ページが検索対象になりサイトマップにも載る。

    [{"title":"作品名","jacket":"/assets/works/sample.jpg","role":"整音、SE演出","url":"https://...","permission":true}]
