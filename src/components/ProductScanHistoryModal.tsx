import React, { useMemo, useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Radio,
  CheckCircle2,
  AlertTriangle,
  QrCode,
} from 'lucide-react';
import type { ProductWithManufacturer } from '../types';

interface ProductScanHistoryModalProps {
  product: ProductWithManufacturer | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenQr?: (product: ProductWithManufacturer) => void;
}

interface ScanEvent {
  id: string;
  city: string;
  region: string;
  time: string;
  date: string;
  ip: string;
  device: string;
  status: 'safe' | 'alert' | 'critical';
  note: string;
  x: number;
  y: number;
}

// Uzbekistan Vector Outline
const UZBEKISTAN_OUTLINE =
  'M 120,135 L 165,115 L 235,130 L 305,155 L 360,185 L 435,188 L 475,180 L 520,205 L 565,210 L 580,230 L 545,245 L 490,235 L 450,225 L 415,255 L 375,285 L 335,280 L 290,270 L 245,240 L 195,230 L 150,200 L 105,185 L 85,155 Z';

export const ProductScanHistoryModal: React.FC<ProductScanHistoryModalProps> = ({
  product,
  isOpen,
  onClose,
  onOpenQr,
}) => {
  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);

  // Generate realistic, consistent scan history telemetry for the product
  const scanHistory: ScanEvent[] = useMemo(() => {
    if (!product) return [];

    const isSuspicious =
      product.is_flagged || (product.scan_count || 0) > (product.max_safe_scans || 3);

    // If it's the known demo clone product ASL-2026-999
    if (product.serial_code === 'ASL-2026-999' || isSuspicious) {
      return [
        {
          id: 'scan-1',
          city: 'Toshkent',
          region: 'Chilonzor tumani, Oziq-ovqat savdo markazi',
          time: '14:10',
          date: 'Bugun',
          ip: '84.54.80.***',
          device: 'iPhone 15 Pro (Safari)',
          status: 'alert',
          note: 'Dastlabki skanerlash — rasta rastasida tekshirildi',
          x: 440,
          y: 194,
        },
        {
          id: 'scan-2',
          city: 'Samarqand',
          region: 'Registon ko‘chasi, Mini-market',
          time: '14:25',
          date: 'Bugun',
          ip: '213.230.108.***',
          device: 'Samsung Galaxy S24 (Chrome)',
          status: 'critical',
          note: 'Geografik anomaliya! 15 daqiqada 310 km masofa bosib o‘tildi (Impossible Travel)',
          x: 371,
          y: 257,
        },
        {
          id: 'scan-3',
          city: 'Andijon',
          region: 'Yangi bozor, Dori vositalari paviloni',
          time: '14:42',
          date: 'Bugun',
          ip: '195.158.30.***',
          device: 'Redmi Note 13 (Chrome)',
          status: 'critical',
          note: 'Klonlangan QR nusxasi aniqlandi (Nusxalangan qadoq)',
          x: 534,
          y: 214,
        },
        {
          id: 'scan-4',
          city: 'Buxoro',
          region: 'Labihovuz savdo do‘koni',
          time: '15:05',
          date: 'Bugun',
          ip: '81.95.230.***',
          device: 'Samsung A54 (Samsung Internet)',
          status: 'critical',
          note: '4-shahar! Bitta kod bir vaqtda 4 xil joyda tekshirilmoqda',
          x: 294,
          y: 252,
        },
      ];
    }

    // Normal safe product (e.g. ASL-2026-001 or newly added items)
    const scanCount = Math.max(1, product.scan_count || 1);
    if (scanCount === 1) {
      return [
        {
          id: 'scan-1',
          city: 'Toshkent',
          region: 'Yunusobod tumani, Korzinka',
          time: '11:24',
          date: 'Kecha',
          ip: '84.54.72.***',
          device: 'iPhone 14 (Mobile Safari)',
          status: 'safe',
          note: 'Muvaffaqiyatli xarid — 1-martalik qonuniy tekshiruv',
          x: 440,
          y: 194,
        },
      ];
    }

    if (scanCount === 2) {
      return [
        {
          id: 'scan-1',
          city: 'Toshkent',
          region: 'Mirzo Ulug‘bek tumani, Makro',
          time: '09:40',
          date: '28-noyabr',
          ip: '84.54.72.***',
          device: 'Xiaomi 13T (Chrome)',
          status: 'safe',
          note: 'Rastada xaridor ko‘zdan kechirdi',
          x: 440,
          y: 194,
        },
        {
          id: 'scan-2',
          city: 'Toshkent',
          region: 'Yunusobod tumani, Xaridor uyi',
          time: '19:15',
          date: '28-noyabr',
          ip: '213.230.98.***',
          device: 'iPhone 13 (Safari)',
          status: 'safe',
          note: 'Sotib olingandan keyingi uy tekshiruvi (2FA PIN bilan tasdiqlandi)',
          x: 440,
          y: 194,
        },
      ];
    }

    // 3 or 4 safe scans (same region, e.g. Klaviatura / Yondaftar / Sedana)
    return [
      {
        id: 'scan-1',
        city: 'Toshkent',
        region: 'Mirobod tumani',
        time: '10:15',
        date: '27-noyabr',
        ip: '84.54.81.***',
        device: 'Android (Chrome)',
        status: 'safe',
        note: 'Dastlabki qadoq tekshiruvi',
        x: 440,
        y: 194,
      },
      {
        id: 'scan-2',
        city: 'Toshkent',
        region: 'Chilonzor tumani',
        time: '14:20',
        date: '28-noyabr',
        ip: '84.54.89.***',
        device: 'iPhone 15 (Safari)',
        status: 'safe',
        note: 'Xaridor tomonidan tasdiqlangan tekshiruv',
        x: 440,
        y: 194,
      },
      {
        id: 'scan-3',
        city: 'Qashqadaryo',
        region: 'Chiroqchi tumani, Zavod ombori',
        time: '17:05',
        date: 'Bugun',
        ip: '195.158.45.***',
        device: 'Zavod skaneri (POS Terminal)',
        status: 'safe',
        note: 'Rasmiy partiya jo‘natmasi tekshiruvi',
        x: 375,
        y: 285,
      },
    ];
  }, [product]);

  const activeScan =
    scanHistory.find((s) => s.id === selectedScanId) || scanHistory[scanHistory.length - 1];

  if (!isOpen || !product) return null;

  const isSuspicious =
    product.is_flagged || (product.scan_count || 0) > (product.max_safe_scans || 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-2xl border border-[#1F1F23] bg-[#0A0A0C] shadow-[0_24px_70px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-[#1F1F23] px-5 py-4 bg-[#0A0A0C]">
          <div className="flex items-center space-x-3 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                isSuspicious
                  ? 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
                  : 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]'
              }`}
            >
              <MapPin className="h-4 w-4" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold tracking-tight text-white truncate">
                  {product.product_name}
                </h2>
                <span className="rounded-md bg-black border border-[#1F1F23] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {product.serial_code}
                </span>
                {isSuspicious ? (
                  <span className="inline-flex items-center space-x-1 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-mono text-[#F59E0B]">
                    <AlertTriangle className="h-3 w-3" strokeWidth={2} />
                    <span>Shubhali klon</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 text-[10px] font-mono text-[#10B981]">
                    <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                    <span>Original toza</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#71717A] mt-0.5">
                Ushbu tovarning qayerlarda va nechida skanerlanganligi bo‘yicha jonli geografik xaritasi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-lg p-1.5 text-[#71717A] hover:bg-white/10 hover:text-white transition-colors shrink-0"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Top Quick Telemetry Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="rounded-xl border border-[#1F1F23] bg-black p-3">
              <span className="text-[10px] text-[#71717A] uppercase tracking-wider block">Jami Skanerlar</span>
              <span className={`text-base font-bold ${isSuspicious ? 'text-[#F59E0B]' : 'text-[#10B981]'}`}>
                {product.scan_count || scanHistory.length} marta
              </span>
            </div>
            <div className="rounded-xl border border-[#1F1F23] bg-black p-3">
              <span className="text-[10px] text-[#71717A] uppercase tracking-wider block">Xavfsiz Chegara</span>
              <span className="text-base font-bold text-white">{product.max_safe_scans || 3} martagacha</span>
            </div>
            <div className="rounded-xl border border-[#1F1F23] bg-black p-3">
              <span className="text-[10px] text-[#71717A] uppercase tracking-wider block">Egalik Holati</span>
              <span className="text-base font-bold text-white">
                {product.is_claimed ? (
                  <span className="text-[#60A5FA]">Band qilingan</span>
                ) : (
                  <span className="text-zinc-400">Erkin</span>
                )}
              </span>
            </div>
            <div className="rounded-xl border border-[#1F1F23] bg-black p-3">
              <span className="text-[10px] text-[#71717A] uppercase tracking-wider block">Partiya / Kategoriya</span>
              <span className="text-sm font-semibold text-zinc-300 truncate block">
                {product.batch_number} • {product.category}
              </span>
            </div>
          </div>

          {/* Live Uzbekistan Scan Map */}
          <div className="rounded-xl border border-[#1F1F23] bg-black overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#18181B] bg-[#050507] px-4 py-2.5">
              <div className="flex items-center space-x-2">
                <Radio
                  className={`h-3.5 w-3.5 animate-pulse ${
                    isSuspicious ? 'text-[#F59E0B]' : 'text-[#10B981]'
                  }`}
                  strokeWidth={2}
                />
                <span className="text-xs font-mono font-semibold text-white uppercase tracking-wider">
                  O‘zbekiston Bo‘yicha Skanerlar Radari
                </span>
                <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-amber-400">
                  DEMO DATA
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#71717A]">
                {scanHistory.length} ta tekshiruv nuqtasi qayd etilgan
              </span>
            </div>

            <div className="relative bg-[#030305] px-2 py-3 sm:px-4">
              <svg
                viewBox="0 0 600 375"
                className="w-full h-auto max-h-[250px] sm:max-h-[280px] select-none"
                role="img"
                aria-label="Mahsulot skanerlarining O‘zbekiston xaritasi"
              >
                <defs>
                  <pattern id="prodRadarGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#18181B" strokeWidth="0.6" />
                  </pattern>
                  <radialGradient id="prodMapGlow" cx="65%" cy="55%" r="55%">
                    <stop
                      offset="0%"
                      stopColor={isSuspicious ? '#F59E0B' : '#10B981'}
                      stopOpacity="0.12"
                    />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="600" height="375" fill="url(#prodRadarGrid)" />
                <circle cx="400" cy="220" r="80" fill="none" stroke="#18181B" strokeWidth="0.75" strokeDasharray="3 4" />
                <circle cx="400" cy="220" r="160" fill="none" stroke="#18181B" strokeWidth="0.75" strokeDasharray="3 4" />

                {/* Country vector */}
                <path
                  d={UZBEKISTAN_OUTLINE}
                  fill="url(#prodMapGlow)"
                  stroke="#3F3F46"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                {/* Trajectory lines if suspicious impossible travel */}
                {isSuspicious && (
                  <g fill="none">
                    <path
                      d="M 440,194 Q 395,210 371,257"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    <path
                      d="M 371,257 Q 455,195 534,214"
                      stroke="#EF4444"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M 371,257 Q 332,238 294,252"
                      stroke="#F59E0B"
                      strokeWidth="1.6"
                      strokeDasharray="3 4"
                    />
                  </g>
                )}

                {/* Scan pins */}
                {scanHistory.map((scan) => {
                  const isSelected = activeScan?.id === scan.id;
                  const color =
                    scan.status === 'safe'
                      ? '#10B981'
                      : scan.status === 'critical'
                      ? '#EF4444'
                      : '#F59E0B';

                  return (
                    <g
                      key={scan.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedScanId(scan.id)}
                    >
                      <circle
                        cx={scan.x}
                        cy={scan.y}
                        r={isSelected ? 16 : 12}
                        fill={color}
                        fillOpacity="0.22"
                      >
                        <animate
                          attributeName="r"
                          values="8;18;8"
                          dur="2.2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                      {isSelected && (
                        <circle
                          cx={scan.x}
                          cy={scan.y}
                          r="9"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      )}
                      <circle
                        cx={scan.x}
                        cy={scan.y}
                        r="4.5"
                        fill="#000000"
                        stroke={color}
                        strokeWidth="2.5"
                      />
                      <text
                        x={scan.x > 490 ? scan.x + 12 : scan.x < 90 ? scan.x - 12 : scan.x}
                        y={scan.y - 12}
                        textAnchor={scan.x > 490 ? 'end' : scan.x < 90 ? 'start' : 'middle'}
                        fill={isSelected ? '#FFFFFF' : '#D4D4D8'}
                        fontSize="11"
                        fontWeight={isSelected ? '700' : '600'}
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        {scan.city} ({scan.time})
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Scan Detail Strip */}
            {activeScan && (
              <div className="border-t border-[#18181B] bg-[#050507] p-3 sm:px-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-white">
                      {activeScan.city} — {activeScan.time} ({activeScan.date})
                    </span>
                    <span className="rounded bg-black border border-[#1F1F23] px-1.5 py-0.2 font-mono text-[10px] text-zinc-400">
                      IP: {activeScan.ip}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A1A1AA]">{activeScan.note}</p>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  {scanHistory.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedScanId(s.id)}
                      className={`px-2 py-1 rounded text-[11px] font-mono border transition-all ${
                        activeScan.id === s.id
                          ? 'border-white/50 bg-white/10 text-white font-bold'
                          : 'border-[#1F1F23] bg-black text-[#71717A] hover:text-white'
                      }`}
                    >
                      #{idx + 1} {s.city}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chronological Scan Timeline List */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] flex items-center gap-1.5 font-mono">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              <span>Vaqt Bo‘yicha Barcha Tekshiruvlar Tarixi:</span>
            </h3>

            <div className="divide-y divide-[#18181B] rounded-xl border border-[#1F1F23] bg-black overflow-hidden">
              {scanHistory.map((scan, i) => (
                <div
                  key={scan.id}
                  onClick={() => setSelectedScanId(scan.id)}
                  className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs cursor-pointer transition-colors ${
                    activeScan?.id === scan.id ? 'bg-[#141418]' : 'hover:bg-[#0A0A0C]'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#1F1F23] bg-[#050507] font-mono text-[11px] text-[#71717A]">
                      0{i + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white">{scan.city}</span>
                        <span className="text-[#52525B]">•</span>
                        <span className="font-mono text-zinc-300 font-semibold">{scan.time}</span>
                        <span className="text-[11px] text-[#71717A]">({scan.date})</span>
                        <span className="rounded bg-[#050507] border border-[#1F1F23] px-1.5 py-0.2 font-mono text-[10px] text-zinc-400">
                          {scan.device}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#71717A] mt-1 leading-relaxed">
                        {scan.region} — <span className="text-zinc-300">{scan.note}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {scan.status === 'safe' ? (
                      <span className="inline-flex items-center space-x-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 text-[10px] font-mono text-[#10B981]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Toza tekshiruv</span>
                      </span>
                    ) : scan.status === 'critical' ? (
                      <span className="inline-flex items-center space-x-1 rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 px-2 py-0.5 text-[10px] font-mono text-[#EF4444]">
                        <AlertTriangle className="h-3 w-3" />
                        <span>Klon / Anomaliya</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-mono text-[#F59E0B]">
                        <AlertTriangle className="h-3 w-3" />
                        <span>Ogohlantirish</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="border-t border-[#18181B] bg-[#050507] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-[#71717A] flex items-center space-x-2">
            <span>2FA Skretch-PIN:</span>
            <span className="font-mono text-white font-semibold">{product.scratch_pin || '7492'}</span>
          </div>

          <div className="flex items-center space-x-2">
            {onOpenQr && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenQr(product);
                }}
                className="inline-flex items-center space-x-1.5 rounded-lg border border-[#27272A] bg-black px-3 py-1.5 text-xs font-semibold text-white hover:border-zinc-500 transition-colors"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>QR Yorliq / 58mm</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Yopish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
