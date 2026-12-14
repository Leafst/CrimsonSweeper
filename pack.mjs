import fs from "node:fs";
import * as pe from "pe-library";
import { Resource, Data } from "resedit";
import { Resvg } from "@resvg/resvg-js";
let out = "release/MioMap-3.2.0",
  dist = "node_modules/electron/dist";
fs.cpSync(dist, out, {
  recursive: true,
  filter: (p) => !/(electron.exe|default_app.asar)$/.test(p),
});
fs.cpSync("app", out + "/resources/app", {
  recursive: true,
  filter: (p) =>
    !/^app[\\/](cast|template|art[\\/](rei|faces|logo)\.png)$/.test(p),
});
fs.cpSync("docs", out + "/docs", {
  recursive: true,
  filter: (p) => !/[\\/]v2-.*png$/.test(p),
});
let exe = pe.NtExecutable.from(fs.readFileSync(dist + "/electron.exe"), {
    ignoreCert: true,
  }),
  res = pe.NtExecutableResource.from(exe);
let icons = [16, 32, 48, 64, 128, 256].map((width) =>
  Data.RawIconItem.from(
    new Resvg(fs.readFileSync("app/art/compass.svg"), {
      fitTo: { mode: "width", value: width },
    })
      .render()
      .asPng(),
    width,
    width,
    32,
  ),
);
for (let { id, lang } of Resource.IconGroupEntry.fromEntries(res.entries))
  Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, icons);
for (let vi of Resource.VersionInfo.fromEntries(res.entries)) {
  for (let l of vi.getAllLanguagesForStringValues())
    vi.setStringValues(l, {
      ProductName: "Mio and the Unfinished Map",
      FileDescription: "澪与未完的地图",
      OriginalFilename: "MioMap.exe",
      CompanyName: "",
      InternalName: "MioMap",
    });
  vi.setProductVersion(3, 2, 0, 0);
  vi.setFileVersion(3, 2, 0, 0);
  vi.outputToResourceEntries(res.entries);
}
res.outputResource(exe);
fs.writeFileSync(out + "/MioMap.exe", Buffer.from(exe.generate()));

for (let file of [
  "README.md",
  "CHANGELOG.md",
  "ALGORITHM.md",
  "TESTS.md",
  "CUSTOM.md",
  "ART_DIRECTION.md",
])
  fs.copyFileSync(file, out + "/" + file);
