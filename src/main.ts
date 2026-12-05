import { nullAds } from "./ads/nullAds";
import { bootGame } from "./game/boot";
import { localPlatform } from "./platform/localPlatform";

const ads = nullAds();
const platform = localPlatform();

bootGame();

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    return;
  }
});
