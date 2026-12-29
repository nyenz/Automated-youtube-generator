# Faster downloads

Why: A 12 minute video is about 21,600 pictures, and all are drawn again after a small change.

Read docs/next/CONTEXT.md first. Files: studio/export.js, makeVideo and videoKey in studio/app.js.

BUILD, in this order, and measure after each
1. SOUND ONLY CHANGED: keep the finished picture track and only make the new sound track. Needs two keys: one for pictures, one for sound. Making the file again then takes seconds instead of many minutes.
2. FINISHED CHAPTERS STAY: encode chapter by chapter with a full picture at the start of each, keep the pieces (IndexedDB), draw only changed chapters again, join them. The joins must be invisible in picture and sound. Check the free space and delete old pieces first. If a piece is damaged, draw it again.
3. CONTINUE after a stop or a closed app from the last finished chapter.
4. REVIEW COPY: 640 x 360 and grey, for checking the story fast.
5. Then look where the time goes for one picture (drawing, copying, packing) and improve the biggest part. Same picture quality: compare pictures before and after.
6. A clear line: what is being made, percent, time left, which chapters are ready.

DONE WHEN: a table shows minutes before and after for: first time, only sound changed, one chapter changed, continue after stop. The file plays in Chrome, VLC and uploads to YouTube. Sound switched off is really off in the file.
