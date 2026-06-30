import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Trash2, Edit3, Save, X, RefreshCw } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { SiteLayout } from "../components/SiteLayout";
import { toast } from "sonner";

const CATEGORIES = ["Сніданки", "Перші страви", "Салати", "Основні страви", "Мангал", "Закуски"];

const EmptyItem = { category: "Сніданки", name: "", description: "", weight: "", price: 0, order: 0 };

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [menu, setMenu] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [about, setAbout] = useState({ title: "", paragraph1: "", paragraph2: "" });
  const [newReview, setNewReview] = useState({ author: "", text: "", rating: 5 });
  const [editing, setEditing] = useState(null); // item id
  const [draft, setDraft] = useState(EmptyItem);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !user.is_admin)) {
      navigate("/login", { replace: true });
    }
  }, [user, loading, navigate]);

  const loadBookings = async () => {
    try { const { data } = await api.get("/admin/bookings"); setBookings(data); }
    catch { toast.error("Не вдалося завантажити заявки"); }
  };
  const loadMenu = async () => {
    try { const { data } = await api.get("/menu"); setMenu(data.items || []); }
    catch { toast.error("Не вдалося завантажити меню"); }
  };

  useEffect(() => { if (user?.is_admin) { loadBookings(); loadMenu(); loadReviews(); loadAbout(); } }, [user]);

  const loadReviews = async () => {
    try { const { data } = await api.get("/reviews"); setReviews(data); }
    catch { toast.error("Не вдалося завантажити відгуки"); }
  };
  const addReview = async () => {
    if (!newReview.author || !newReview.text) { toast.error("Заповніть автора і текст"); return; }
    try { await api.post("/admin/reviews", { ...newReview, rating: Number(newReview.rating) || 5 }); toast.success("Відгук додано"); setNewReview({ author: "", text: "", rating: 5 }); loadReviews(); }
    catch { toast.error("Помилка"); }
  };
  const deleteReview = async (id) => {
    if (!window.confirm("Видалити відгук?")) return;
    try { await api.delete(`/admin/reviews/${id}`); toast.success("Видалено"); loadReviews(); }
    catch { toast.error("Помилка"); }
  };
  const loadAbout = async () => {
    try { const { data } = await api.get("/content/about"); setAbout(data); }
    catch {}
  };
  const saveAbout = async () => {
    try { await api.put("/admin/content/about", about); toast.success("Збережено"); }
    catch { toast.error("Помилка"); }
  };

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/admin/bookings/${id}`, { status });
      toast.success("Статус оновлено");
      loadBookings();
    } catch { toast.error("Помилка оновлення"); }
  };
  const deleteBooking = async (id) => {
    if (!window.confirm("Видалити цю заявку?")) return;
    try { await api.delete(`/admin/bookings/${id}`); toast.success("Видалено"); loadBookings(); }
    catch { toast.error("Помилка видалення"); }
  };

  const startEdit = (item) => { setEditing(item.id); setDraft({ ...item }); };
  const cancelEdit = () => { setEditing(null); setDraft(EmptyItem); };
  const saveEdit = async () => {
    try {
      await api.patch(`/menu/${editing}`, { ...draft, price: Number(draft.price) || 0 });
      toast.success("Збережено");
      cancelEdit(); loadMenu();
    } catch { toast.error("Помилка збереження"); }
  };
  const createItem = async () => {
    if (!draft.name || !draft.price) { toast.error("Назва та ціна обов'язкові"); return; }
    try {
      await api.post("/menu", { ...draft, price: Number(draft.price) || 0 });
      toast.success("Створено");
      setShowNew(false); setDraft(EmptyItem); loadMenu();
    } catch { toast.error("Помилка створення"); }
  };
  const deleteItem = async (id) => {
    if (!window.confirm("Видалити цю страву?")) return;
    try { await api.delete(`/menu/${id}`); toast.success("Видалено"); loadMenu(); }
    catch { toast.error("Помилка видалення"); }
  };

  if (loading || !user) {
    return <SiteLayout><div className="py-32 text-center text-brand-ink2">Завантаження…</div></SiteLayout>;
  }

  const Input = (props) => (
    <input {...props} className={"w-full bg-brand-bg2 border border-gold-faint focus:border-brand-gold px-3 py-2 text-sm text-brand-ink outline-none " + (props.className || "")} />
  );

  return (
    <SiteLayout>
      <section className="py-16" data-testid="admin-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-gold-faint">
            <div>
              <div className="text-[11px] uppercase tracking-[0.3em] text-brand-gold">Адмін-панель</div>
              <h1 className="mt-2 font-serif text-4xl text-brand-ink">Вітаємо, {user.name?.split(" ")[0] || "Адмін"}</h1>
              <div className="mt-1 text-sm text-brand-ink2">{user.email}</div>
            </div>
            <button onClick={async () => { await logout(); navigate("/"); }} data-testid="admin-logout" className="inline-flex items-center gap-2 px-5 py-2 border border-gold-faint text-brand-ink2 text-[11px] uppercase tracking-[0.22em] hover:border-brand-gold hover:text-brand-gold">
              <LogOut size={14} /> Вийти
            </button>
          </div>

          <div className="mt-8 flex gap-2 border border-gold-faint p-1 w-fit">
            <button onClick={() => setTab("bookings")} data-testid="admin-tab-bookings" className={`px-5 py-2 text-[11px] uppercase tracking-[0.22em] ${tab === "bookings" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2"}`}>Заявки ({bookings.length})</button>
            <button onClick={() => setTab("menu")} data-testid="admin-tab-menu" className={`px-5 py-2 text-[11px] uppercase tracking-[0.22em] ${tab === "menu" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2"}`}>Меню ({menu.length})</button>
            <button onClick={() => setTab("reviews")} data-testid="admin-tab-reviews" className={`px-5 py-2 text-[11px] uppercase tracking-[0.22em] ${tab === "reviews" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2"}`}>Відгуки ({reviews.length})</button>
            <button onClick={() => setTab("about")} data-testid="admin-tab-about" className={`px-5 py-2 text-[11px] uppercase tracking-[0.22em] ${tab === "about" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2"}`}>Про нас</button>
          </div>

          {tab === "bookings" && (
            <div className="mt-8" data-testid="admin-bookings">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-2xl text-brand-ink">Заявки на бронювання</h2>
                <button onClick={loadBookings} className="inline-flex items-center gap-2 text-xs text-brand-ink2 hover:text-brand-gold"><RefreshCw size={14} /> Оновити</button>
              </div>
              <div className="overflow-x-auto border border-gold-faint">
                <table className="w-full text-sm">
                  <thead className="bg-brand-bg2 text-brand-ink2/70 text-[11px] uppercase tracking-[0.18em]">
                    <tr>
                      <th className="text-left p-3">Дата заявки</th>
                      <th className="text-left p-3">Тип</th>
                      <th className="text-left p-3">Ім'я</th>
                      <th className="text-left p-3">Телефон</th>
                      <th className="text-left p-3">Коли</th>
                      <th className="text-left p-3">Гості</th>
                      <th className="text-left p-3">Подія</th>
                      <th className="text-left p-3">Статус</th>
                      <th className="text-left p-3">Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 && <tr><td colSpan="9" className="p-6 text-center text-brand-ink2">Поки немає заявок.</td></tr>}
                    {bookings.map(b => (
                      <tr key={b.id} className="border-t border-gold-faint align-top">
                        <td className="p-3 text-brand-ink2 whitespace-nowrap">{new Date(b.created_at).toLocaleString("uk-UA")}</td>
                        <td className="p-3"><span className="text-[11px] uppercase tracking-[0.18em] text-brand-gold">{b.type === "banquet" ? "Банкет" : "Столик"}</span></td>
                        <td className="p-3 text-brand-ink">{b.name}</td>
                        <td className="p-3"><a href={`tel:${b.phone}`} className="hover:text-brand-gold">{b.phone}</a></td>
                        <td className="p-3 text-brand-ink2">{b.date} {b.time}</td>
                        <td className="p-3 text-brand-ink2">{b.guests || "—"}</td>
                        <td className="p-3 text-brand-ink2">{b.event_type || "—"}</td>
                        <td className="p-3">
                          <select value={b.status} onChange={(e) => setStatus(b.id, e.target.value)} data-testid={`booking-status-${b.id}`} className="bg-brand-bg2 border border-gold-faint px-2 py-1 text-xs">
                            <option value="new">Нова</option>
                            <option value="confirmed">Підтверджена</option>
                            <option value="done">Завершена</option>
                            <option value="rejected">Відхилена</option>
                          </select>
                        </td>
                        <td className="p-3"><button onClick={() => deleteBooking(b.id)} data-testid={`booking-delete-${b.id}`} className="text-brand-ink2 hover:text-red-400"><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                    {bookings.length > 0 && bookings[0].comment && <tr><td colSpan="9" className="p-3 text-xs text-brand-ink2/70 italic">* Натисніть на заявку для деталей (коментарі зберігаються у БД).</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "menu" && (
            <div className="mt-8" data-testid="admin-menu">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-2xl text-brand-ink">Управління меню</h2>
                <button onClick={() => { setShowNew(true); setDraft(EmptyItem); }} data-testid="admin-add-item" className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-brand-bg text-[11px] uppercase tracking-[0.22em] hover:bg-brand-goldLight">
                  <Plus size={14} /> Додати страву
                </button>
              </div>

              {showNew && (
                <div className="mb-6 border border-brand-gold p-5 grid md:grid-cols-6 gap-3" data-testid="admin-new-form">
                  <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="bg-brand-bg2 border border-gold-faint px-3 py-2 text-sm text-brand-ink">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <Input placeholder="Назва" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="md:col-span-2" />
                  <Input placeholder="Вага" value={draft.weight} onChange={(e) => setDraft({ ...draft, weight: e.target.value })} />
                  <Input placeholder="Ціна" type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                  <div className="flex gap-2">
                    <button onClick={createItem} className="px-3 py-2 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.2em]"><Save size={14} /></button>
                    <button onClick={() => setShowNew(false)} className="px-3 py-2 border border-gold-faint text-brand-ink2"><X size={14} /></button>
                  </div>
                  <Input placeholder="Опис" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="md:col-span-6" />
                </div>
              )}

              <div className="overflow-x-auto border border-gold-faint">
                <table className="w-full text-sm">
                  <thead className="bg-brand-bg2 text-brand-ink2/70 text-[11px] uppercase tracking-[0.18em]">
                    <tr>
                      <th className="text-left p-3">Категорія</th>
                      <th className="text-left p-3">Назва</th>
                      <th className="text-left p-3">Опис</th>
                      <th className="text-left p-3">Вага</th>
                      <th className="text-left p-3">Ціна</th>
                      <th className="text-left p-3">Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menu.map(it => editing === it.id ? (
                      <tr key={it.id} className="border-t border-gold-faint bg-brand-bg2/40">
                        <td className="p-2">
                          <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="bg-brand-bg2 border border-gold-faint px-2 py-1 text-sm w-full">
                            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                          </select>
                        </td>
                        <td className="p-2"><Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></td>
                        <td className="p-2"><Input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></td>
                        <td className="p-2"><Input value={draft.weight} onChange={(e) => setDraft({ ...draft, weight: e.target.value })} /></td>
                        <td className="p-2"><Input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></td>
                        <td className="p-2 flex gap-2">
                          <button onClick={saveEdit} data-testid={`menu-save-${it.id}`} className="text-brand-gold"><Save size={16} /></button>
                          <button onClick={cancelEdit} className="text-brand-ink2"><X size={16} /></button>
                        </td>
                      </tr>
                    ) : (
                      <tr key={it.id} className="border-t border-gold-faint">
                        <td className="p-3 text-brand-gold">{it.category}</td>
                        <td className="p-3 text-brand-ink">{it.name}</td>
                        <td className="p-3 text-brand-ink2 max-w-md truncate">{it.description}</td>
                        <td className="p-3 text-brand-ink2">{it.weight}</td>
                        <td className="p-3 text-brand-ink">{it.price} ₴</td>
                        <td className="p-3 flex gap-3">
                          <button onClick={() => startEdit(it)} data-testid={`menu-edit-${it.id}`} className="text-brand-ink2 hover:text-brand-gold"><Edit3 size={16} /></button>
                          <button onClick={() => deleteItem(it.id)} data-testid={`menu-delete-${it.id}`} className="text-brand-ink2 hover:text-red-400"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === "reviews" && (
            <div className="mt-8" data-testid="admin-reviews">
              <h2 className="font-serif text-2xl text-brand-ink mb-4">Відгуки гостей</h2>
              <div className="border border-brand-gold p-5 grid md:grid-cols-12 gap-3 mb-6" data-testid="admin-new-review">
                <input placeholder="Автор" value={newReview.author} onChange={(e) => setNewReview({ ...newReview, author: e.target.value })} className="md:col-span-3 bg-brand-bg2 border border-gold-faint px-3 py-2 text-sm text-brand-ink outline-none" />
                <input placeholder="Текст відгуку" value={newReview.text} onChange={(e) => setNewReview({ ...newReview, text: e.target.value })} className="md:col-span-6 bg-brand-bg2 border border-gold-faint px-3 py-2 text-sm text-brand-ink outline-none" />
                <input type="number" min="1" max="5" step="0.5" placeholder="Рейтинг" value={newReview.rating} onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })} className="md:col-span-2 bg-brand-bg2 border border-gold-faint px-3 py-2 text-sm text-brand-ink outline-none" />
                <button onClick={addReview} data-testid="admin-add-review" className="md:col-span-1 px-3 py-2 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.2em]"><Plus size={14} /></button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {reviews.map(r => (
                  <div key={r.id} className="border border-gold-faint p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-serif text-lg text-brand-ink">{r.author}</div>
                        <div className="text-[11px] uppercase tracking-[0.22em] text-brand-gold">★ {r.rating}</div>
                      </div>
                      <button onClick={() => deleteReview(r.id)} data-testid={`review-delete-${r.id}`} className="text-brand-ink2 hover:text-red-400"><Trash2 size={16} /></button>
                    </div>
                    <p className="mt-3 text-sm text-brand-ink2 leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "about" && (
            <div className="mt-8 max-w-3xl" data-testid="admin-about">
              <h2 className="font-serif text-2xl text-brand-ink mb-4">Текст «Про ресторан»</h2>
              <div className="space-y-4">
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/70">Заголовок</span>
                  <input value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} data-testid="about-title" className="mt-2 w-full bg-brand-bg2 border border-gold-faint focus:border-brand-gold px-3 py-2 text-brand-ink outline-none" />
                </label>
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/70">Перший абзац</span>
                  <textarea rows="4" value={about.paragraph1} onChange={(e) => setAbout({ ...about, paragraph1: e.target.value })} data-testid="about-p1" className="mt-2 w-full bg-brand-bg2 border border-gold-faint focus:border-brand-gold px-3 py-2 text-brand-ink outline-none resize-none" />
                </label>
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/70">Другий абзац</span>
                  <textarea rows="3" value={about.paragraph2} onChange={(e) => setAbout({ ...about, paragraph2: e.target.value })} data-testid="about-p2" className="mt-2 w-full bg-brand-bg2 border border-gold-faint focus:border-brand-gold px-3 py-2 text-brand-ink outline-none resize-none" />
                </label>
                <button onClick={saveAbout} data-testid="about-save" className="inline-flex items-center gap-2 px-6 py-3 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.25em]"><Save size={14} /> Зберегти</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
