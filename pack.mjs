import fs from "node:fs";
import * as pe from "pe-library";
import { Resource, Data } from "resedit";
import { Resvg } from "@resvg/resvg-js";
let out = "release/CrimsonSweeper",
  dist = "node_modules/electron/dist";
fs.cpSync(dist, out, {
  recursive: true,
  filter: (p) => !/(electron.exe|default_app.asar)$/.test(p),
});
fs.cpSync("app", out + "/resources/app", { recursive: true });
fs.cpSync("docs", out + "/docs", { recursive: true });
let exe = pe.NtExecutable.from(fs.readFileSync(dist + "/electron.exe"), {
    ignoreCert: true,
  }),
  res = pe.NtExecutableResource.from(exe);
let icons = [16, 32, 48, 64, 128, 256].map((width) =>
  Data.RawIconItem.from(
    new Resvg(fs.readFileSync("app/art/icon.svg"), {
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
      ProductName: "Crimson Sweeper",
      FileDescription: "绯红雷区",
      OriginalFilename: "CrimsonSweeper.exe",
      CompanyName: "",
      InternalName: "CrimsonSweeper",
    });
  vi.setProductVersion(2, 0, 0, 0);
  vi.outputToResourceEntries(res.entries);
}
res.outputResource(exe);
fs.writeFileSync(out + "/CrimsonSweeper.exe", Buffer.from(exe.generate()));

for (let file of [
  "README.md",
  "CHANGELOG.md",
  "ALGORITHM.md",
  "TESTS.md",
  "CUSTOM.md",
])
  fs.copyFileSync(file, out + "/" + file);
