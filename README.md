# Gabriel — хичээлийн reel-үүд

Gabriel's Trading Arena-гийн офлайн хичээлээс тасдсан reel-үүд (Drive «Offline lesson reels» хүснэгт).
`videos/` дахь файлуудыг n8n «Gabriel — Scheduled Reels (IG + FB)» workflow commit sha-д бэхлэгдсэн raw холбоосоор
Instagram (gabriel.wavecounter) болон Facebook хуудас руу тавина. Хуваарь, тайлбар, эхний comment нь
`monkherdenett-eng/gabriel-reels`-ийн `manifest.json`-д байна.

`pipeline.mjs` — Drive-аас татаж, libx264 crf 25 (≤3.5 Mbps), yuv420p tv/bt709, AAC 160k болгож шахна.
