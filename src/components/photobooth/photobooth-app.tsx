"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ADD_ONS,
  CAPTURE_TARGET,
  PACKAGES,
  STEPS,
  preferredWallpaper,
  sampleFrames,
  type BoothPackage,
  type FlowStep,
} from "@/components/photobooth/config";
import { CaptureStep } from "@/components/photobooth/steps/capture-step";
import { DownloadStep } from "@/components/photobooth/steps/download-step";
import { FrameStep } from "@/components/photobooth/steps/frame-step";
import { PackageStep } from "@/components/photobooth/steps/package-step";
import { SessionStep } from "@/components/photobooth/steps/session-step";
import { KioskShell } from "@/components/photobooth/ui";
import { useCamera } from "@/hooks/use-camera";
import { composeTemplate, detectPhotoSlots } from "@/lib/photobooth/composer";
import type { BoothAssets, CapturedPhoto, PhotoSlot } from "@/lib/photobooth/types";

function drawVideoToDataUrl(video: HTMLVideoElement) {
  const canvas = document.createElement("canvas");
  const width = video.videoWidth || 1280;
  const height = video.videoHeight || 720;
  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  canvas.width = width;
  canvas.height = height;
  context.translate(width, 0);
  context.scale(-1, 1);
  context.drawImage(video, 0, 0, width, height);
  return canvas.toDataURL("image/png", 0.95);
}

export function PhotoboothApp({ assets }: { assets: BoothAssets }) {
  const [step, setStep] = useState<FlowStep>("package");
  const [selectedPackage, setSelectedPackage] = useState<BoothPackage>(PACKAGES[0]);
  const [sessionCount, setSessionCount] = useState(1);
  const [keychains, setKeychains] = useState(1);
  const [extraPrints, setExtraPrints] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState(assets.templates[0]);
  const [captured, setCaptured] = useState<CapturedPhoto[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownDuration, setCountdownDuration] = useState(5);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [slots, setSlots] = useState<PhotoSlot[]>([]);
  const [isComposing, setIsComposing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { state: cameraState, error: cameraError, startCamera, stopCamera } = useCamera(videoRef);
  const fallbackFrames = useMemo(() => sampleFrames(assets), [assets]);
  const wallpaper = useMemo(() => preferredWallpaper(assets), [assets]);
  const sampleGif = useMemo(
    () => assets.sessions.flatMap((session) => session.items).find((item) => item.kind === "gif"),
    [assets.sessions],
  );
  const total = selectedPackage.price * sessionCount + keychains * ADD_ONS[0].price + extraPrints * ADD_ONS[1].price;

  useEffect(() => {
    if (!selectedTemplate) {
      return;
    }

    detectPhotoSlots(selectedTemplate.url)
      .then(setSlots)
      .catch(() => setSlots([]));
  }, [selectedTemplate]);

  useEffect(() => {
    if (step === "capture") {
      startCamera();
    } else {
      stopCamera();
    }
  }, [step, startCamera, stopCamera]);

  const composePhotos = useCallback(
    async (photos: (CapturedPhoto | null | undefined)[]) => {
      if (!selectedTemplate || photos.length === 0) {
        return;
      }

      setIsComposing(true);
      try {
        const result = await composeTemplate(selectedTemplate.url, photos);
        setResultUrl(result.dataUrl);
        setPreviewUrl(result.dataUrl);
        setSlots(result.slots);
      } finally {
        setIsComposing(false);
      }
    },
    [selectedTemplate],
  );

  useEffect(() => {
    if (captured.length > 0) {
      const timer = setTimeout(() => {
        composePhotos(captured);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectedTemplate, composePhotos, captured]);

  const captureOne = useCallback(
    (fallbackIndex: number) => {
      const dataUrl = videoRef.current ? drawVideoToDataUrl(videoRef.current) : null;
      const fallback = fallbackFrames[fallbackIndex % Math.max(1, fallbackFrames.length)];
      const source = dataUrl || fallback?.dataUrl;

      if (!source) {
        return null;
      }

      return { id: crypto.randomUUID(), dataUrl: source, createdAt: Date.now() };
    },
    [fallbackFrames],
  );

  const runCaptureSequence = useCallback(
    async (targetIndices?: number[]) => {
      if (isCapturing) return;

      setIsCapturing(true);
      const currentShots = targetIndices?.length ? [...captured] : [];

      if (!targetIndices?.length) {
        setPreviewUrl(null);
      }
      
      const shotsToTake = targetIndices?.length ? targetIndices : Array.from({ length: CAPTURE_TARGET }).map((_, i) => i);

      for (const shot of shotsToTake) {
      for (let tick = countdownDuration; tick > 0; tick -= 1) {
        setCountdown(tick);
        await new Promise((resolve) => setTimeout(resolve, 760));
      }

      setCountdown(0);
      await new Promise((resolve) => setTimeout(resolve, 180));
      const photo = captureOne(shot);
      if (photo) {
        currentShots[shot] = photo;
        setCaptured([...currentShots]);
        
        composeTemplate(selectedTemplate.url, currentShots)
          .then(res => setPreviewUrl(res.dataUrl))
          .catch(() => {});
      }
      await new Promise((resolve) => setTimeout(resolve, 360));
    }

    setCountdown(null);
    setIsCapturing(false);
    await composePhotos(currentShots);
  }, [captureOne, captured, composePhotos, countdownDuration, isCapturing, selectedTemplate.url]);

  const goBack = () => {
    const current = STEPS.findIndex((item) => item.id === step);
    const previous = STEPS[Math.max(0, current - 1)]?.id;
    if (previous) {
      setStep(previous);
    }
  };

  const handleSwapPhotos = useCallback((fromIndex: number, toIndex: number) => {
    setCaptured((prev) => {
      const copy = [...prev];
      const temp = copy[fromIndex];
      copy[fromIndex] = copy[toIndex];
      copy[toIndex] = temp;
      return copy;
    });
  }, []);

  return (
    <KioskShell assets={assets} canBack={step !== "package"} onBack={goBack} step={step} wallpaper={wallpaper}>
      {step === "package" ? (
        <PackageStep
          onSelect={(item) => {
            setSelectedPackage(item);
            setStep("session");
          }}
          selectedPackage={selectedPackage}
        />
      ) : null}

      {step === "session" ? (
        <SessionStep
          extraPrints={extraPrints}
          keychains={keychains}
          onNext={() => setStep("frame")}
          selectedPackage={selectedPackage}
          sessionCount={sessionCount}
          setExtraPrints={setExtraPrints}
          setKeychains={setKeychains}
          setSessionCount={setSessionCount}
          total={total}
        />
      ) : null}

      {step === "frame" ? (
        <FrameStep
          assets={assets}
          onNext={() => setStep("capture")}
          onSelectTemplate={(template) => {
            setSelectedTemplate(template);
            setResultUrl(null);
          }}
          selectedTemplate={selectedTemplate}
          slotsCount={slots.length}
        />
      ) : null}

      {step === "capture" ? (
        <CaptureStep
          cameraError={cameraError}
          cameraState={cameraState}
          captured={captured}
          countdown={countdown}
          countdownDuration={countdownDuration}
          setCountdownDuration={setCountdownDuration}
          finishSession={() => {
            if (captured.length > 0) {
              setStep("download");
            } else {
              composePhotos(fallbackFrames).then(() => setStep("download"));
            }
          }}
          isCapturing={isCapturing}
          isComposing={isComposing}
          loadSamples={() => {
            setCaptured(fallbackFrames);
            composePhotos(fallbackFrames);
          }}
          resetCaptured={() => {
            setCaptured([]);
            setResultUrl(null);
            setPreviewUrl(null);
          }}
          runCaptureSequence={runCaptureSequence}
          selectedTemplate={selectedTemplate}
          previewUrl={previewUrl}
          startCamera={startCamera}
          videoRef={videoRef}
          onGoToFrameStep={() => setStep("frame")}
          slots={slots}
          onSwapPhotos={handleSwapPhotos}
        />
      ) : null}

      {step === "download" ? (
        <DownloadStep
          captured={captured}
          onChooseFrameAgain={() => {
            setStep("frame");
            setResultUrl(null);
          }}
          resultUrl={resultUrl}
          sampleGif={sampleGif}
          selectedPackage={selectedPackage}
          total={total}
        />
      ) : null}
    </KioskShell>
  );
}
