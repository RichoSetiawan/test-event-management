"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import {
  ArrowLeft, Trophy, Star, Medal, Flame, Heart, ThumbsUp, Award,
  Send, ChevronDown, X, Eye, BarChart3, MessageSquare, Calendar,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  trophy: <Trophy className="w-6 h-6" />,
  star: <Star className="w-6 h-6" />,
  medal: <Medal className="w-6 h-6" />,
  fire: <Flame className="w-6 h-6" />,
  heart: <Heart className="w-6 h-6" />,
  "thumbs-up": <ThumbsUp className="w-6 h-6" />,
};

const iconOptions = ["trophy", "star", "medal", "fire", "heart", "thumbs-up"];

const iconColorMap: Record<string, string> = {
  trophy: "bg-amber-100 text-amber-600 border-amber-200",
  star: "bg-yellow-100 text-yellow-600 border-yellow-200",
  medal: "bg-blue-100 text-blue-600 border-blue-200",
  fire: "bg-orange-100 text-orange-600 border-orange-200",
  heart: "bg-pink-100 text-pink-600 border-pink-200",
  "thumbs-up": "bg-emerald-100 text-emerald-600 border-emerald-200",
};

export default function AwardsPage() {
  const { user, isAdmin, isSuperAdmin } = useAuth();
  const [awards, setAwards] = useState<any[]>([]);
  const [syaoList, setSyaoList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Give Award Form
  const [awardSyaoId, setAwardSyaoId] = useState("");
  const [awardTitle, setAwardTitle] = useState("");
  const [awardDesc, setAwardDesc] = useState("");
  const [awardIcon, setAwardIcon] = useState("trophy");
  const [awardSubmitting, setAwardSubmitting] = useState(false);

  // Feedback Form
  const [fbSyaoId, setFbSyaoId] = useState("");
  const [fbText, setFbText] = useState("");
  const [fbRating, setFbRating] = useState(5);
  const [fbSubmitting, setFbSubmitting] = useState(false);

  // Detail view
  const [selectedSyao, setSelectedSyao] = useState<any>(null);
  const [syaoPerf, setSyaoPerf] = useState<any>(null);
  const [syaoFeedbacks, setSyaoFeedbacks] = useState<any[]>([]);
  const [syaoAwards, setSyaoAwards] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!user || !isAdmin) return;
    loadData();
  }, [user, isAdmin]);

  async function loadData() {
    setLoading(true);
    try {
      const [awardsRes, syaoRes] = await Promise.all([
        api.getAllVisibleAwards(),
        api.getAllSyao(),
      ]);
      if (awardsRes.success) setAwards(awardsRes.data || []);
      if (syaoRes.success) setSyaoList(syaoRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleGiveAward(e: React.FormEvent) {
    e.preventDefault();
    if (!awardSyaoId) return;
    setAwardSubmitting(true);
    try {
      const res = await api.giveAward(Number(awardSyaoId), {
        awardTitle,
        awardDescription: awardDesc,
        awardIcon,
      });
      if (res.success) {
        setAwardTitle("");
        setAwardDesc("");
        setAwardIcon("trophy");
        setAwardSyaoId("");
        loadData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAwardSubmitting(false);
    }
  }

  async function handleGiveFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!fbSyaoId) return;
    setFbSubmitting(true);
    try {
      const res = await api.giveFeedback(Number(fbSyaoId), {
        feedbackText: fbText,
        rating: fbRating,
      });
      if (res.success) {
        setFbText("");
        setFbRating(5);
        setFbSyaoId("");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFbSubmitting(false);
    }
  }

  async function openDetail(syao: any) {
    setSelectedSyao(syao);
    setDetailLoading(true);
    try {
      const [perfRes, fbRes, awRes] = await Promise.all([
        api.getSyaoPerformance(syao.id),
        api.getSyaoFeedback(syao.id),
        api.getSyaoAwards(syao.id),
      ]);
      if (perfRes.success) setSyaoPerf(perfRes.data);
      if (fbRes.success) setSyaoFeedbacks(fbRes.data || []);
      if (awRes.success) setSyaoAwards(awRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailLoading(false);
    }
  }

  function renderStars(rating: number) {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-4 h-4 ${i < rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
    ));
  }

  if (!user || !isAdmin) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
            <Award className="w-7 h-7" /> Awards & Recognition
          </h1>
          <p className="text-emerald-600">Apresiasi untuk SYAO berprestasi</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <span className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Awards Wall */}
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" /> Awards Wall
              </h2>
              {awards.length === 0 ? (
                <p className="text-gray-400 text-sm bg-white rounded-2xl p-8 text-center border">Belum ada award</p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {awards.map((award: any, idx: number) => {
                    const ico = award.awardIcon || "trophy";
                    const colorCls = iconColorMap[ico] || iconColorMap.trophy;
                    return (
                      <div key={idx} className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100 hover:shadow-xl transition-all">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${colorCls}`}>
                            {iconMap[ico] || iconMap.trophy}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-800 truncate">{award.awardTitle}</h3>
                            <p className="text-xs text-gray-500 truncate">{award.awardDescription}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t">
                          <span className="font-medium text-emerald-700">{award.syaoName || "SYAO"}</span>
                          <span>{award.createdAt ? new Date(award.createdAt).toLocaleDateString("id-ID") : "-"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Give Award Form (SuperAdmin only) */}
            {isSuperAdmin && (
              <section className="bg-white rounded-2xl shadow-lg p-6 border border-amber-100">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" /> Berikan Award
                </h2>
                <form onSubmit={handleGiveAward} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pilih SYAO</label>
                      <div className="relative">
                        <select value={awardSyaoId} onChange={(e) => setAwardSyaoId(e.target.value)}
                          className="w-full border-2 rounded-xl px-4 py-3 appearance-none bg-white text-gray-800 focus:border-emerald-500 focus:outline-none" required>
                          <option value="">-- Pilih SYAO --</option>
                          {syaoList.map((s: any) => (
                            <option key={s.id} value={s.id}>{s.fullName || s.username}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                      <div className="flex gap-2 flex-wrap">
                        {iconOptions.map((ico) => (
                          <button key={ico} type="button" onClick={() => setAwardIcon(ico)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all ${awardIcon === ico ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:border-gray-300"}`}>
                            <span className={iconColorMap[ico]?.split(" ").slice(1).join(" ") || ""}>
                              {iconMap[ico]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Judul Award</label>
                    <input type="text" value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)}
                      placeholder="Contoh: Best Performance Q1"
                      className="w-full border-2 rounded-xl px-4 py-3 focus:border-emerald-500 focus:outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                    <textarea value={awardDesc} onChange={(e) => setAwardDesc(e.target.value)} rows={2}
                      placeholder="Deskripsi singkat tentang pencapaian..."
                      className="w-full border-2 rounded-xl px-4 py-3 focus:border-emerald-500 focus:outline-none resize-none" />
                  </div>
                  <button type="submit" disabled={awardSubmitting || !awardSyaoId || !awardTitle}
                    className="bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-40 font-semibold flex items-center gap-2">
                    {awardSubmitting ? <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> : <Send className="w-5 h-5" />}
                    Berikan Award
                  </button>
                </form>
              </section>
            )}

            {/* SYAO Performance Cards */}
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" /> SYAO Performance
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {syaoList.map((syao: any) => (
                  <div key={syao.id} className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100 hover:shadow-xl transition-all cursor-pointer"
                    onClick={() => openDetail(syao)}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                        {(syao.fullName || syao.username || "?")[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 truncate">{syao.fullName || syao.username}</p>
                        <p className="text-xs text-gray-500">{syao.city || "-"}</p>
                      </div>
                      <Eye className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
                {syaoList.length === 0 && (
                  <p className="text-gray-400 text-sm col-span-full text-center py-6">Tidak ada SYAO</p>
                )}
              </div>
            </section>

            {/* Give Feedback Form (SuperAdmin only) */}
            {isSuperAdmin && (
              <section className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-500" /> Berikan Feedback
                </h2>
                <form onSubmit={handleGiveFeedback} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pilih SYAO</label>
                    <div className="relative">
                      <select value={fbSyaoId} onChange={(e) => setFbSyaoId(e.target.value)}
                        className="w-full border-2 rounded-xl px-4 py-3 appearance-none bg-white text-gray-800 focus:border-emerald-500 focus:outline-none" required>
                        <option value="">-- Pilih SYAO --</option>
                        {syaoList.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.fullName || s.username}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Feedback</label>
                    <textarea value={fbText} onChange={(e) => setFbText(e.target.value)} rows={3}
                      placeholder="Tulis feedback untuk SYAO..."
                      className="w-full border-2 rounded-xl px-4 py-3 focus:border-emerald-500 focus:outline-none resize-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button key={r} type="button" onClick={() => setFbRating(r)}
                          className="p-1 hover:scale-110 transition-transform">
                          <Star className={`w-7 h-7 ${r <= fbRating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <button type="submit" disabled={fbSubmitting || !fbSyaoId || !fbText}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-40 font-semibold flex items-center gap-2">
                    {fbSubmitting ? <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> : <Send className="w-5 h-5" />}
                    Kirim Feedback
                  </button>
                </form>
              </section>
            )}

            {/* Detail Modal */}
            {selectedSyao && (
              <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedSyao(null)}>
                <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="sticky top-0 bg-white border-b p-5 flex items-center justify-between rounded-t-2xl z-10">
                    <h3 className="font-bold text-gray-800 text-lg">{selectedSyao.fullName || selectedSyao.username}</h3>
                    <button onClick={() => setSelectedSyao(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  <div className="p-5 space-y-5">
                    {detailLoading ? (
                      <div className="text-center py-8">
                        <span className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
                      </div>
                    ) : (
                      <>
                        {syaoPerf && (
                          <div className="grid grid-cols-3 gap-3">
                            <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
                              <p className="text-xl font-bold text-emerald-700">{syaoPerf.bookings || 0}</p>
                              <p className="text-[10px] text-emerald-600">Bookings</p>
                            </div>
                            <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                              <p className="text-xl font-bold text-blue-700">{syaoPerf.attendance || 0}</p>
                              <p className="text-[10px] text-blue-600">Attendance</p>
                            </div>
                            <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-100">
                              <p className="text-xl font-bold text-amber-700">{syaoPerf.score || 0}</p>
                              <p className="text-[10px] text-amber-600">Score</p>
                            </div>
                          </div>
                        )}

                        {syaoAwards.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                              <Trophy className="w-4 h-4 text-amber-500" /> Awards ({syaoAwards.length})
                            </h4>
                            <div className="space-y-2">
                              {syaoAwards.map((a: any, i: number) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                                  <span className={iconColorMap[a.awardIcon || "trophy"]?.split(" ").slice(1).join(" ") || ""}>
                                    {iconMap[a.awardIcon || "trophy"] || iconMap.trophy}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm text-gray-800">{a.awardTitle}</p>
                                    <p className="text-xs text-gray-500">{a.awardDescription}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {syaoFeedbacks.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                              <MessageSquare className="w-4 h-4 text-blue-500" /> Feedback ({syaoFeedbacks.length})
                            </h4>
                            <div className="space-y-2">
                              {syaoFeedbacks.map((f: any, i: number) => (
                                <div key={i} className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                  <div className="flex items-center gap-1 mb-1">{renderStars(f.rating || 0)}</div>
                                  <p className="text-sm text-gray-700">{f.feedbackText || f.text}</p>
                                  {f.createdAt && (
                                    <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                      <Calendar className="w-3 h-3" /> {new Date(f.createdAt).toLocaleDateString("id-ID")}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {syaoAwards.length === 0 && syaoFeedbacks.length === 0 && (
                          <p className="text-gray-400 text-sm text-center py-4">Belum ada award atau feedback</p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
