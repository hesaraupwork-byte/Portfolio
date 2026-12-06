'use client';

import { useState } from 'react';
import {
  HiOutlineFilm,
  HiOutlinePhoto,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { adminAPI, projectsAPI } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

async function uploadToCloudinary(file, resourceType, sig) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('api_key', sig.apiKey);
  fd.append('timestamp', String(sig.timestamp));
  fd.append('signature', sig.signature);
  fd.append('folder', sig.folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`,
    { method: 'POST', body: fd }
  );
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Failed to upload ${file.name}`);
  }
  return { url: data.secure_url, publicId: data.public_id };
}

const emptyForm = {
  title: '',
  description: '',
  category: '',
  tags: '',
  projectUrl: '',
  order: 0,
};

function FileChips({ files, onRemove }) {
  if (files.length === 0) return null;

  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {files.map((item, idx) => (
        <li
          key={`${item.name}-${item.size}-${idx}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs"
        >
          <span className="max-w-[180px] truncate">{item.name}</span>
          <button
            type="button"
            onClick={() => onRemove(idx)}
            aria-label={`Remove ${item.name}`}
            className="text-white/60 transition-colors hover:text-red-400"
          >
            <HiOutlineXMark className="text-sm" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectForm({ adminKey, editingProject, onDone, onCancel }) {
  const [form, setForm] = useState(
    editingProject
      ? {
          title: editingProject.title || '',
          description: editingProject.description || '',
          category: editingProject.category || '',
          tags: (editingProject.tags || []).join(', '),
          projectUrl: editingProject.projectUrl || '',
          order: editingProject.order || 0,
        }
      : emptyForm
  );
  const [file, setFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [videoFiles, setVideoFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleAddGallery = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setGalleryFiles((prev) => [...prev, ...picked]);
    }
    e.target.value = '';
  };

  const handleAddVideos = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setVideoFiles((prev) => [...prev, ...picked]);
    }
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!editingProject && !file) {
      setError('Please choose an image');
      return;
    }

    setSaving(true);
    setStatusLabel('Preparing…');
    try {
      const hasFiles = Boolean(file) || galleryFiles.length > 0 || videoFiles.length > 0;
      let coverUpload = null;
      let uploadedImages = [];
      let uploadedVideos = [];

      if (hasFiles) {
        setStatusLabel('Uploading media…');
        const sig = await adminAPI.getUploadSignature(adminKey);

        const [coverRes, galleryRes, videoRes] = await Promise.all([
          file ? uploadToCloudinary(file, 'image', sig) : Promise.resolve(null),
          Promise.all(galleryFiles.map((f) => uploadToCloudinary(f, 'image', sig))),
          Promise.all(videoFiles.map((f) => uploadToCloudinary(f, 'video', sig))),
        ]);

        coverUpload = coverRes;
        uploadedImages = galleryRes;
        uploadedVideos = videoRes;
      }

      setStatusLabel('Saving project…');
      const payload = {
        ...form,
        ...(coverUpload
          ? { imageUrl: coverUpload.url, imagePublicId: coverUpload.publicId }
          : {}),
        images: uploadedImages,
        videos: uploadedVideos,
      };

      const result = editingProject
        ? await projectsAPI.update(editingProject._id, payload, adminKey)
        : await projectsAPI.create(payload, adminKey);

      if (result?._id) {
        onDone();
      } else {
        setError(result?.message || 'Failed to save project');
      }
    } catch (err) {
      setError(err?.message || 'Failed to save project');
    } finally {
      setSaving(false);
      setStatusLabel('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-black/[.08] p-6 dark:border-white/[.145]"
    >
      <h3 className="text-lg font-semibold">
        {editingProject ? 'Edit Project' : 'New Project'}
      </h3>

      <input
        name="title"
        placeholder="Title"
        value={form.title}
        onChange={handleChange}
        required
        className="rounded-lg border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
      />
      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        required
        rows={4}
        className="resize-none rounded-lg border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
      />
      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        required
        className="rounded-lg border border-black/[.08] bg-[#111214] px-3 py-2 text-sm text-[#f2f2f0] [color-scheme:dark] dark:border-white/[.145]"
      >
        <option value="" disabled className="bg-[#111214] text-[#8a8a86]">
          Select a category
        </option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat} className="bg-[#111214] text-[#f2f2f0]">
            {cat}
          </option>
        ))}
      </select>
      <input
        name="tags"
        placeholder="Tags, comma separated"
        value={form.tags}
        onChange={handleChange}
        className="rounded-lg border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
      />
      <input
        name="projectUrl"
        placeholder="Live/external URL (optional)"
        value={form.projectUrl}
        onChange={handleChange}
        className="rounded-lg border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
      />
      <input
        type="number"
        name="order"
        placeholder="Display order"
        value={form.order}
        onChange={handleChange}
        className="rounded-lg border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
      />

      <div>
        <p className="mb-2 text-sm font-medium">
          {editingProject ? 'Replace cover image (optional)' : 'Cover image'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-sm font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <HiOutlinePhoto className="text-base" />
            <span>{file ? 'Change Cover Image' : 'Choose Cover Image'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </label>
          {file && (
            <FileChips files={[file]} onRemove={() => setFile(null)} />
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          Gallery images (unlimited, optional{editingProject ? ' — adds to existing' : ''})
        </p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-sm font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
          <HiOutlinePhoto className="text-base" />
          <span>
            {galleryFiles.length > 0
              ? `Add More Images (${galleryFiles.length} selected)`
              : 'Choose Gallery Images'}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddGallery}
            className="sr-only"
          />
        </label>
        <FileChips
          files={galleryFiles}
          onRemove={(idx) =>
            setGalleryFiles((prev) => prev.filter((_, i) => i !== idx))
          }
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          Project videos (unlimited, optional{editingProject ? ' — adds to existing' : ''})
        </p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-sm font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
          <HiOutlineFilm className="text-base" />
          <span>
            {videoFiles.length > 0
              ? `Add More Videos (${videoFiles.length} selected)`
              : 'Choose Videos'}
          </span>
          <input
            type="file"
            accept="video/*"
            multiple
            onChange={handleAddVideos}
            className="sr-only"
          />
        </label>
        <FileChips
          files={videoFiles}
          onRemove={(idx) =>
            setVideoFiles((prev) => prev.filter((_, i) => i !== idx))
          }
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:opacity-90 disabled:opacity-50"
        >
          {saving ? statusLabel || 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-black/[.08] px-5 py-2.5 text-sm font-medium dark:border-white/[.145]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
