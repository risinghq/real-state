import { expect, test } from "bun:test";

import { listingMedia } from "@/lib/listing-media";

test.each([
  ["https://www.youtube.com/watch?v=aqz-KE_bpKQ&t=10s", "/embed/aqz-KE_bpKQ?"],
  ["https://youtu.be/aqz-KE_bpKQ?si=abc", "/embed/aqz-KE_bpKQ?"],
  ["https://m.youtube.com/shorts/aqz-KE_bpKQ", "/embed/aqz-KE_bpKQ?"],
  ["https://vimeo.com/76979871", "/video/76979871?"],
  ["https://vimeo.com/channels/staffpicks/76979871", "/video/76979871?"],
  ["https://vimeo.com/76979871/0a1b2c3d4e", "&h=0a1b2c3d4e"],
  ["https://my.matterport.com/show/?m=SxQL3iGyoDo", "?m=SxQL3iGyoDo&"],
  ["https://kuula.co/post/7lR2f", "/share/7lR2f"],
  ["https://kuula.co/share/collection/7lR2f?fs=1", "/share/collection/7lR2f"],
])("the page plays %s", (link, src) => {
  expect(listingMedia(link)?.src).toContain(src);
});

test.each([
  "https://video.example/1",
  "https://www.youtube.com/@agency",
  "https://youtube.com.example/watch?v=aqz-KE_bpKQ",
  "https://www.youtube.com/watch?v=a%22%3E%3Cscript",
  "https://vimeo.com/about",
  "https://kuula.co/explore",
])("%s stays a link", (link) => {
  expect(listingMedia(link)).toBeNull();
});
