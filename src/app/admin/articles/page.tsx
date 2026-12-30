"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/SupabaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { ErrorState, Skeleton } from "@/components/ui/Primitives";
import { BLOG_CATEGORIES } from "@/lib/data/blog-types";
import { btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface AdminArticle {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  author: string;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  tags: string[];
  featured_image_url: string | null;
  published_date: string | null;
  updated_at: string;
}

interface FormState {
  title: string;
  slug: string;
  category: string;
  author: string;
  status: "draft" | "published";
  publishedDate: string;
  tags: string;
  featuredImageUrl: string;
  seoTitle: string;
  seoDescription: string;
  content: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  category: "Exam Preparation",
  author: "Admin",
  status: "draft",
  publishedDate: "",
  tags: "",
  featuredImageUrl: "",
  seoTitle: "",
  seoDescription: "",
  content: "",
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminArticlesPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getIdToken]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/articles", { headers: await authHeaders(), cache: "no-store" });
      const json = (await res.json()) as { articles?: AdminArticle[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load articles.");
      setArticles(json.articles ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load articles.");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  }

  function openEdit(article: AdminArticle) {
    setEditingId(article.id);
    setForm({
      title: article.title,
      slug: article.slug,
      category: article.category,
      author: article.author || "Admin",
      status: article.status === "published" ? "published" : "draft",
      publishedDate: toLocalInput(article.published_date),
      tags: (article.tags ?? []).join(", "),
      featuredImageUrl: article.featured_image_url || "",
      seoTitle: article.seo_title || "",
      seoDescription: article.seo_description || "",
      content: article.content,
    });
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        title: form.title,
        slug: form.slug,
        category: form.category,
        author: form.author,
        status: form.status,
        publishedDate: form.publishedDate ? new Date(form.publishedDate).toISOString() : "",
        tags: form.tags,
        featuredImageUrl: form.featuredImageUrl,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        content: form.content,
      };
      const res = await fetch("/api/admin/articles", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { article?: AdminArticle; error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save the article.");
      pushToast(editingId ? "Article updated." : "Article created.", "info");
      setEditorOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not save the article.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(article: AdminArticle) {
    try {
      const nextStatus = article.status === "published" ? "draft" : "published";
      const res = await fetch("/api/admin/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ id: article.id, status: nextStatus }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not change status.");
      pushToast(nextStatus === "published" ? "Article published." : "Article moved to drafts.", "info");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not change status.", "error");
    }
  }

  async function removeArticle(article: AdminArticle) {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(article.id)}`, {
        method: "DELETE",
        headers: await authHeaders(),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not delete article.");
      pushToast("Article deleted.", "info");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not delete article.", "error");
    }
  }

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className={`${cardClass} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Blog CMS</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Create, edit, review and publish articles. Drafts stay private until you publish them. Every article
              needs human review before publishing. Published articles appear in the blog, search and sitemap.
            </p>
          </div>
          <button type="button" onClick={openNew} className={btnPrimary}>
            New article
          </button>
        </div>
      </div>

      {editorOpen && (
        <form onSubmit={(e) => void handleSave(e)} className={`${cardClass} space-y-4 p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {editingId ? "Edit article" : "New article"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditorOpen(false);
                setEditingId(null);
              }}
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="art-title" className={labelClass}>Title</label>
              <input
                id="art-title"
                required
                minLength={10}
                maxLength={170}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
                placeholder="e.g., SSC CGL 2027 preparation strategy for working students"
              />
            </div>
            <div>
              <label htmlFor="art-slug" className={labelClass}>Slug (leave empty to build from title)</label>
              <input
                id="art-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className={inputClass}
                placeholder="ssc-cgl-2027-preparation-strategy"
              />
            </div>
            <div>
              <label htmlFor="art-category" className={labelClass}>Category</label>
              <select
                id="art-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="art-author" className={labelClass}>Author</label>
              <input
                id="art-author"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="art-status" className={labelClass}>Status</label>
              <select
                id="art-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value === "published" ? "published" : "draft" })}
                className={inputClass}
              >
                <option value="draft">Draft (private)</option>
                <option value="published">Published (public)</option>
              </select>
            </div>
            <div>
              <label htmlFor="art-date" className={labelClass}>Publish date (optional)</label>
              <input
                id="art-date"
                type="datetime-local"
                value={form.publishedDate}
                onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="art-tags" className={labelClass}>Tags (comma separated)</label>
              <input
                id="art-tags"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className={inputClass}
                placeholder="SSC CGL, Quantitative Aptitude"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="art-image" className={labelClass}>Featured image URL (optional)</label>
              <input
                id="art-image"
                type="url"
                value={form.featuredImageUrl}
                onChange={(e) => setForm({ ...form, featuredImageUrl: e.target.value })}
                className={inputClass}
                placeholder="https://..."
              />
            </div>
            <div>
              <label htmlFor="art-seo-title" className={labelClass}>SEO title (max 70)</label>
              <input
                id="art-seo-title"
                maxLength={70}
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="art-seo-desc" className={labelClass}>Meta description (max 160)</label>
              <input
                id="art-seo-desc"
                maxLength={160}
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="art-content" className={labelClass}>Content (Markdown, headings with ##)</label>
              <textarea
                id="art-content"
                rows={16}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className={`${inputClass} font-mono text-xs leading-relaxed`}
                placeholder={"## Introduction\n\nWrite original, accurate study guidance here..."}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Create article"}
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, status: "draft" })}
              className={btnSecondary}
            >
              Mark as draft
            </button>
          </div>
        </form>
      )}

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          CMS Articles ({articles.length})
        </h3>
        {articles.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            No CMS articles yet. Create your first article with the “New article” button.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {articles.map((article) => (
              <li key={article.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        article.status === "published"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                      }`}
                    >
                      {article.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{article.category}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {article.status === "published" ? (
                      <Link href={`/blog/${article.slug}`} className="hover:underline">{article.title}</Link>
                    ) : (
                      article.title
                    )}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">/blog/{article.slug}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button type="button" onClick={() => openEdit(article)} className={btnSecondary}>
                    Edit
                  </button>
                  <button type="button" onClick={() => void toggleStatus(article)} className={btnSecondary}>
                    {article.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeArticle(article)}
                    className={`${btnSecondary} !text-rose-600 dark:!text-rose-400`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
