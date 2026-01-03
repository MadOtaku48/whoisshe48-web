"use client";

import { useState, useRef } from "react";

interface FaceResult {
  matched: boolean;
  name_jp: string;
  name_en: string;
  name_ko: string;
  generation: string;
  team: string;
  confidence: number;
  face_index: number;
  bbox: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
}

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [results, setResults] = useState<FaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0.4);
  const [showJapanese, setShowJapanese] = useState(true);
  const [showKorean, setShowKorean] = useState(true);
  const [showEnglish, setShowEnglish] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target?.result as string);
        setResults([]);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target?.result as string);
        setResults([]);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processImage = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: image,
          min_confidence: confidence,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results || []);
      }
    } catch (err) {
      setError("Failed to process image. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (result: FaceResult) => {
    const names: string[] = [];
    if (showJapanese && result.name_jp) names.push(result.name_jp);
    if (showKorean && result.name_ko) names.push(result.name_ko);
    if (showEnglish && result.name_en) names.push(result.name_en);
    return names.length > 0 ? names.join(" / ") : result.name_jp || "Unknown";
  };

  const matchedResults = results.filter((r) => r.matched);

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-pink-600">WhoIsShe48</h1>
          <p className="text-gray-600 text-sm">48그룹 얼굴 인식 서비스</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Image Upload */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">이미지 업로드</h2>
              <div
                className="border-2 border-dashed border-pink-300 rounded-lg p-8 text-center cursor-pointer hover:border-pink-500 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                <div className="text-pink-500 mb-2">
                  <svg
                    className="w-12 h-12 mx-auto"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-gray-600">클릭하거나 이미지를 드래그하세요</p>
              </div>
            </div>

            {/* Options */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">옵션</h2>

              {/* Confidence Threshold */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  신뢰도 임계값: {Math.round(confidence * 100)}%
                </label>
                <input
                  type="range"
                  min="0.2"
                  max="0.8"
                  step="0.05"
                  value={confidence}
                  onChange={(e) => setConfidence(parseFloat(e.target.value))}
                  className="w-full h-2 bg-pink-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Language Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  표시 언어
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={showJapanese}
                      onChange={(e) => setShowJapanese(e.target.checked)}
                      className="rounded text-pink-500 focus:ring-pink-500"
                    />
                    <span className="ml-2 text-sm">日本語</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={showKorean}
                      onChange={(e) => setShowKorean(e.target.checked)}
                      className="rounded text-pink-500 focus:ring-pink-500"
                    />
                    <span className="ml-2 text-sm">한국어</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={showEnglish}
                      onChange={(e) => setShowEnglish(e.target.checked)}
                      className="rounded text-pink-500 focus:ring-pink-500"
                    />
                    <span className="ml-2 text-sm">English</span>
                  </label>
                </div>
              </div>

              {/* Process Button */}
              <button
                onClick={processImage}
                disabled={!image || loading}
                className="w-full bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    처리 중...
                  </span>
                ) : (
                  "얼굴 인식"
                )}
              </button>
            </div>
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Preview */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">이미지</h2>
              <div className="relative min-h-[300px] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                {image ? (
                  <img
                    src={image}
                    alt="Uploaded"
                    className="max-w-full max-h-[500px] object-contain"
                  />
                ) : (
                  <p className="text-gray-400">이미지를 업로드하세요</p>
                )}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4">
                  인식 결과 ({matchedResults.length}명)
                </h2>

                {matchedResults.length === 0 ? (
                  <p className="text-gray-500">
                    인식된 멤버가 없습니다. 신뢰도 임계값을 낮춰보세요.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {matchedResults.map((result, idx) => (
                      <div
                        key={idx}
                        className="border border-pink-200 rounded-lg p-4 bg-pink-50"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg">
                              {getDisplayName(result)}
                            </h3>
                            {result.generation && (
                              <p className="text-sm text-gray-600">
                                {result.generation}
                                {result.team && ` / ${result.team}`}
                              </p>
                            )}
                          </div>
                          <span className="bg-pink-500 text-white text-sm font-medium px-2 py-1 rounded">
                            {Math.round(result.confidence * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Summary */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    감지된 얼굴: {results.length}명 / 인식됨:{" "}
                    {matchedResults.length}명
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-100 mt-12 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-600 text-sm">
          <p>WhoIsShe48 - AKB48 Face Recognition</p>
          <p className="mt-1">Powered by InsightFace + Replicate</p>
        </div>
      </footer>
    </main>
  );
}
