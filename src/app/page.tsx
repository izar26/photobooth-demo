import { PhotoboothApp } from "@/components/photobooth/photobooth-app";
import { getPhotoboothAssets } from "@/lib/assets";

export default async function Home() {
  const assets = await getPhotoboothAssets();

  return <PhotoboothApp assets={assets} />;
}
