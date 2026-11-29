import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  BookOpen,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Check,
  Calendar,
  User,
  Globe,
  FileText,
  Archive,
  Image as ImageIcon,
  Upload,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Star
} from 'lucide-react';

const presetGradients = [
  { id: 'grad-blue', name: 'Cool Breeze', css: 'from-blue-500 to-indigo-600' },
  { id: 'grad-green', name: 'Fresh Forest', css: 'from-emerald-400 to-teal-600' },
  { id: 'grad-sunset', name: 'Sunset Glow', css: 'from-rose-500 to-orange-500' },
  { id: 'grad-purple', name: 'Royal Dream', css: 'from-purple-500 to-pink-600' }
];

const CATEGORIES = ['Technology', 'Engineering', 'Industry Trends', 'Solar Guides', 'Site Challenges', 'Updates'];

export default function Blogs({ defaultRole }) {
  // Authentication Role check
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedFeatured, setSelectedFeatured] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentPost, setCurrentPost] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form input state
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    shortDescription: '',
    category: 'Technology',
    tagsString: '',
    content: '',
    seoTitle: '',
    seoDescription: '',
    gradientId: 'grad-blue',
    status: 'Draft',
    isFeatured: false,
    featuredImageFile: null,
    featuredImagePath: '',
    galleryFiles: [],
    existingGallery: []
  });

  // Fetch blogs from DB
  const fetchBlogs = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (selectedStatus !== 'All') params.append('status', selectedStatus);
      if (selectedFeatured !== 'All') params.append('isFeatured', selectedFeatured === 'Featured' ? 'true' : 'false');
      params.append('sortBy', sortBy);
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      const response = await fetch(`/api/blogs?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve blogs from server.');
      }

      setPosts(data.blogs);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [search, selectedCategory, selectedStatus, selectedFeatured, sortBy, currentPage]);

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [slugError, setSlugError] = useState('');

  const validateSlug = (val) => {
    if (!val.trim()) {
      return 'Slug is required.';
    }
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(val)) {
      return 'Slug must contain only lowercase letters, numbers, and hyphens, and cannot have leading, trailing, or consecutive hyphens.';
    }
    return '';
  };

  const slugify = (text) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  };

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can create blogs.');
      return;
    }
    setCurrentPost(null);
    setFormData({
      title: '',
      slug: '',
      shortDescription: '',
      category: 'Technology',
      tagsString: '',
      content: '',
      seoTitle: '',
      seoDescription: '',
      gradientId: 'grad-blue',
      status: 'Draft',
      isFeatured: false,
      featuredImageFile: null,
      featuredImagePath: '',
      galleryFiles: [],
      existingGallery: []
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (post) => {
    setCurrentPost(post);
    setFormData({
      title: post.title,
      slug: post.slug || '',
      shortDescription: post.shortDescription || '',
      category: post.category,
      tagsString: post.tags ? post.tags.join(', ') : '',
      content: post.content,
      seoTitle: post.seoTitle || '',
      seoDescription: post.seoDescription || '',
      gradientId: post.gradientId || 'grad-blue',
      status: post.status,
      isFeatured: post.isFeatured || false,
      featuredImageFile: null,
      featuredImagePath: post.featuredImage || '',
      galleryFiles: [],
      existingGallery: post.gallery || []
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    clearAllErrors();
  };

  const handleOpenPreview = (post) => {
    setCurrentPost(post);
    setIsPreviewOpen(true);
  };

  const handleTitleChange = (e) => {
    const titleVal = e.target.value;
    if (titleVal.trim()) {
      hideError(document.getElementById('blog-title'));
    }
    setFormData(prev => {
      const nextData = { ...prev, title: titleVal };
      if (!isSlugManuallyEdited || !prev.slug.trim()) {
        nextData.slug = slugify(titleVal);
        setSlugError('');
        setTimeout(() => {
          const sEl = document.getElementById('blog-slug');
          if (sEl && !validateSlug(nextData.slug)) hideError(sEl);
        }, 10);
      }
      return nextData;
    });
  };

  const handleSlugChange = (e) => {
    const val = e.target.value.toLowerCase().replace(/\s+/g, '-');
    setIsSlugManuallyEdited(true);
    setFormData(prev => ({
      ...prev,
      slug: val
    }));
    if (!val.trim()) {
      setIsSlugManuallyEdited(false);
      setSlugError('Slug is required.');
    } else {
      const err = validateSlug(val);
      setSlugError(err);
      if (!err) {
        hideError(document.getElementById('blog-slug'));
      }
    }
  };

  const handleFeaturedImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file (PNG, JPG, WEBP).');
        return;
      }
      setFormData(prev => ({
        ...prev,
        featuredImageFile: file
      }));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert(`Skipped file "${file.name}" because it is not a valid image file.`);
        return false;
      }
      return true;
    });

    setFormData(prev => ({
      ...prev,
      galleryFiles: [...prev.galleryFiles, ...validFiles]
    }));
  };

  const handleRemoveExistingGalleryImage = (imagePath) => {
    setFormData(prev => ({
      ...prev,
      existingGallery: prev.existingGallery.filter(img => img !== imagePath)
    }));
  };

  const handleRemoveNewGalleryImage = (index) => {
    setFormData(prev => ({
      ...prev,
      galleryFiles: prev.galleryFiles.filter((_, idx) => idx !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title.trim()) {
      const el = document.getElementById('blog-title');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.shortDescription.trim()) {
      const el = document.getElementById('blog-shortDescription');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.content.trim()) {
      const el = document.getElementById('blog-content');
      showError(el, 'Please fill out this field.');
      return;
    }

    const currentSlugError = validateSlug(formData.slug);
    if (currentSlugError) {
      const el = document.getElementById('blog-slug');
      showError(el, currentSlugError);
      return;
    }

    setFormLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      const fd = new FormData();
      fd.append('title', formData.title.trim());
      fd.append('slug', formData.slug.trim());
      fd.append('shortDescription', formData.shortDescription.trim());
      fd.append('content', formData.content);
      fd.append('category', formData.category);
      fd.append('gradientId', formData.gradientId);
      fd.append('seoTitle', formData.seoTitle.trim());
      fd.append('seoDescription', formData.seoDescription.trim());

      // Strict role boundary logic for Draft saving on Admin updates
      let targetStatus = formData.status;
      if (!isSuperAdmin) {
        // Enforce fallback to Draft if trying to publish/archive or maintain non-superAdmin boundaries
        if (formData.status !== 'Draft') {
          targetStatus = 'Draft';
          alert('Direct publishing is disabled for standard Admin role. This post will be saved as Draft requiring Super Admin review.');
        }
      }
      fd.append('status', targetStatus);

      // Enforce Featured toggle for Super Admin only
      const targetIsFeatured = isSuperAdmin ? formData.isFeatured : false;
      fd.append('isFeatured', targetIsFeatured);

      // Parse tags
      const tagsArray = formData.tagsString
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);
      fd.append('tags', JSON.stringify(tagsArray));

      // Featured image attachment
      if (formData.featuredImageFile) {
        fd.append('featuredImage', formData.featuredImageFile);
      } else {
        fd.append('featuredImage', formData.featuredImagePath);
      }

      // New Gallery attachments
      if (formData.galleryFiles.length > 0) {
        formData.galleryFiles.forEach(file => {
          fd.append('gallery', file);
        });
      }

      // Existing gallery list
      fd.append('existingGallery', JSON.stringify(formData.existingGallery));

      const url = currentPost ? `/api/blogs/${currentPost._id}` : '/api/blogs';
      const method = currentPost ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: fd
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit blog post.');
      }

      setSuccess(currentPost ? `Blog "${data.title}" successfully updated.` : `Blog "${data.title}" successfully created.`);
      handleCloseForm();
      fetchBlogs();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can delete blogs.');
      return;
    }
    setError('');
    setSuccess('');

    if (window.confirm(`Are you sure you want to soft-delete the blog post "${title}"?`)) {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`/api/blogs/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to delete blog.');
        }

        setSuccess(`Blog "${title}" has been successfully soft-deleted.`);
        if (currentPage > 1 && posts.length <= 1) {
          setCurrentPage(currentPage - 1);
        } else {
          fetchBlogs();
        }
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleTogglePublish = async (post) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin roles can publish or unpublish directly.');
      return;
    }
    setError('');
    setSuccess('');

    const newStatus = post.status === 'Published' ? 'Draft' : 'Published';
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/blogs/${post._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update blog publication status.');
      }

      setSuccess(`Status for blog "${post.title}" changed to ${newStatus}.`);
      fetchBlogs();
    } catch (err) {
      setError(err.message);
    }
  };

  const getGradientClass = (gradId) => {
    const grad = presetGradients.find(g => g.id === gradId);
    return grad ? grad.css : 'from-gray-500 to-slate-700';
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BookOpen className="text-blue-600" size={24} />
            Blog Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">Publish, schedule, edit, and organize content articles.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 p-2 rounded-xl text-xs shrink-0">
            <span className="font-semibold text-slate-600 flex items-center gap-1.5 px-2">
              <ShieldAlert size={14} className="text-blue-600" /> Current Role:
            </span>
            <span className={`px-2.5 py-1 rounded-lg font-bold shadow-sm ${isSuperAdmin ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
              }`}>
              {defaultRole}
            </span>
          </div>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer"
            >
              <Plus size={16} />
              New Post
            </button>
          )}
        </div>
      </div>

      {/* Role Notice banner */}
      <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs ${isSuperAdmin
        ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
        : 'bg-amber-50 text-amber-800 border-amber-100'
        }`}>
        <div className={`w-2 h-2 rounded-full shrink-0 ${isSuperAdmin ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <p className="leading-relaxed">
          {isSuperAdmin
            ? 'Logged in as **Super Admin**: You have full authority to create, edit, delete, publish, or archive any content post, manage SEO fields, toggle features, and upload banner assets.'
            : 'Logged in as **Admin**: You can view and edit existing posts, update body content, upload images, and update SEO fields. Creating and deleting are restricted, and status changes require Super Admin review.'
          }
        </p>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-100 flex items-center gap-2">
          <CheckCircle2 size={16} /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 text-sm font-semibold border border-rose-100 flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Filters, search and layout control */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-col lg:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search blogs by title, tags, description..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={selectedFeatured}
                onChange={(e) => { setSelectedFeatured(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Feats</option>
                <option value="Featured">Featured Only</option>
                <option value="Regular">Regular Only</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto col-span-2 sm:col-span-1"
              >
                <option value="newest">Sort by: Newest</option>
                <option value="oldest">Sort by: Oldest</option>
                <option value="title">Sort by: Title A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tab Status selections */}
        <div className="flex border-b border-gray-100 gap-6 text-sm overflow-x-auto scrollbar-none whitespace-nowrap">
          {[
            { id: 'All', label: 'All Posts', icon: BookOpen },
            { id: 'Published', label: 'Published', icon: Globe },
            { id: 'Draft', label: 'Drafts', icon: FileText },
            { id: 'Archived', label: 'Archived', icon: Archive }
          ].map((tab) => {
            const isTabActive = selectedStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setSelectedStatus(tab.id); setCurrentPage(1); }}
                className={`flex items-center gap-2 pb-3 font-semibold transition-all border-b-2 cursor-pointer shrink-0 ${isTabActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Blog Listing Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600 mb-3" size={24} />
            <p className="text-sm">Fetching content blogs list...</p>
          </div>
        ) : posts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  <th className="p-4 w-24">Banner</th>
                  <th className="p-4">Article Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Author & Info</th>
                  <th className="p-4 w-32">Status</th>
                  <th className="p-4 w-40 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {posts.map((post) => {
                  const createdDate = new Date(post.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  });
                  return (
                    <tr key={post._id} className="hover:bg-slate-50/50 group transition-colors">
                      {/* Image cover / fallback gradient */}
                      <td className="p-4">
                        {post.featuredImage ? (
                          <img
                            src={post.featuredImage}
                            alt={post.title}
                            className="w-16 h-10 rounded-lg object-cover shadow-inner shrink-0 border border-slate-200"
                            onError={(e) => {
                              // If image fails, fallback to rendering the gradient
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'block';
                            }}
                          />
                        ) : null}
                        <div
                          style={{ display: post.featuredImage ? 'none' : 'block' }}
                          className={`w-16 h-10 rounded-lg bg-gradient-to-br ${getGradientClass(post.gradientId)} shadow-inner shrink-0`}
                        />
                      </td>

                      {/* Title & tags */}
                      <td className="p-4 max-w-xs sm:max-w-sm xl:max-w-md">
                        <div className="flex items-center gap-1.5">
                          {post.isFeatured && (
                            <span className="p-0.5 bg-amber-50 text-amber-500 border border-amber-200 rounded-md shadow-sm" title="Featured Post">
                              <Star size={12} fill="currentColor" />
                            </span>
                          )}
                          <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                            {post.title}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{post.shortDescription}</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {post.tags && post.tags.map((t, idx) => (
                            <span key={idx} className="text-[10px] bg-slate-50 border border-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg">
                          {post.category}
                        </span>
                      </td>

                      {/* Author and dates */}
                      <td className="p-4 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                          <User size={12} className="text-slate-400" />
                          {post.createdBy?.name || 'Admin'}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Calendar size={12} className="text-slate-400" />
                          {createdDate}
                        </div>
                      </td>

                      {/* Status Toggle Switch */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(post)}
                            disabled={!isSuperAdmin}
                            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${post.status === 'Published' ? 'bg-emerald-500' : 'bg-slate-500'
                              } ${isSuperAdmin ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                            title={isSuperAdmin ? 'Click to toggle Publish/Draft status' : 'Status change restricted'}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${post.status === 'Published' ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                          <span className={`text-xs font-bold ${post.status === 'Published' ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {post.status}
                          </span>
                        </div>
                      </td>


                      {/* Action buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenPreview(post)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                            title="Preview Post"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(post)}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                            title="Edit Post Details"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(post._id, post.title)}
                            disabled={!isSuperAdmin}
                            className={`p-1.5 rounded-lg transition-all ${isSuperAdmin
                              ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                              : 'text-slate-200 cursor-not-allowed opacity-50'
                              }`}
                            title={isSuperAdmin ? 'Delete Post' : 'Delete (Super Admin Only)'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <BookOpen className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="font-semibold text-sm">No blog posts found matching filters.</p>
            <p className="text-xs text-gray-400 mt-1">Try updating your filters or search keywords.</p>
          </div>
        )}

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
            <span className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">
                {Math.min(currentPage * itemsPerPage, totalItems)}
              </span>{' '}
              of <span className="font-semibold text-slate-700">{totalItems}</span> articles
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === 1
                  ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronLeft size={16} />
              </button>
              {(() => {
                const pages = [];
                const maxVisiblePages = 5;
                if (totalPages <= maxVisiblePages) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  pages.push(1);
                  let start = Math.max(2, currentPage - 1);
                  let end = Math.min(totalPages - 1, currentPage + 1);
                  if (currentPage <= 2) {
                    end = 3;
                  } else if (currentPage >= totalPages - 1) {
                    start = totalPages - 2;
                  }
                  if (start > 2) pages.push('...');
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (end < totalPages - 1) pages.push('...');
                  pages.push(totalPages);
                }
                return pages.map((pageNum, index) => {
                  if (pageNum === '...') {
                    return (
                      <span key={`ellipsis-${index}`} className="w-8 h-8 flex items-center justify-center text-xs font-bold text-slate-400 select-none shrink-0">
                        ...
                      </span>
                    );
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${currentPage === pageNum ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                });
              })()}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === totalPages
                  ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Create & Edit Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                {currentPost ? `Edit Blog Post: ${currentPost.title}` : 'Create New Blog Post'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5" noValidate>
              {/* Title input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Post Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="blog-title"
                  type="text"
                  value={formData.title}
                  onChange={handleTitleChange}
                  placeholder="Enter a descriptive post title..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Slug URL <span className="text-red-500">*</span>
                </label>
                <input
                  id="blog-slug"
                  type="text"
                  value={formData.slug}
                  onChange={handleSlugChange}
                  placeholder="e.g. solar-panels"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  This slug will be used in the URL.
                </p>
              </div>

              {/* Category, Status & Feature row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                  >
                    {CATEGORIES.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Status</label>
                  <select
                    value={formData.status}
                    disabled={!isSuperAdmin}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    <option value="Draft">Save as Draft</option>
                    <option value="Published">Publish Post</option>
                    <option value="Archived">Archive Post</option>
                  </select>
                  {!isSuperAdmin && (
                    <p className="text-[10px] text-amber-600 mt-1">Super Admin approval required for publishing.</p>
                  )}
                </div>

                <div className="flex flex-col justify-end pb-2">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 disabled:opacity-50"
                    />
                    Featured Article
                  </label>
                  {!isSuperAdmin && (
                    <p className="text-[9px] text-slate-400 mt-0.5">Super Admin privilege required.</p>
                  )}
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Short Summary description <span className="text-red-500">*</span>
                </label>
                <input
                  id="blog-shortDescription"
                  type="text"
                  value={formData.shortDescription}
                  onChange={(e) => {
                    setFormData({ ...formData, shortDescription: e.target.value });
                    if (e.target.value.trim()) hideError(document.getElementById('blog-shortDescription'));
                  }}
                  placeholder="Enter a brief teaser/summary (1-2 sentences)..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              {/* Tags text input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={formData.tagsString}
                  onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                  placeholder="solar, clean-energy, storage-packs"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              {/* Featured banner section (Select Gradient or Upload Image) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Featured Cover Image (Upload or Pick Fallback Gradient)</label>

                {/* Upload featured image */}
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="text-slate-400 shrink-0" size={18} />
                      <span className="text-xs font-semibold text-slate-700">Image Asset Upload</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Recommended: high resolution landscape banner (JPG, PNG, WEBP).</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFeaturedImageChange}
                      className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer mt-2.5 w-full"
                    />
                  </div>

                  {/* Visual preview */}
                  <div className="shrink-0 w-28 h-16 rounded-lg border border-slate-200 bg-white overflow-hidden shadow-inner flex items-center justify-center relative group">
                    {formData.featuredImageFile ? (
                      <img
                        src={URL.createObjectURL(formData.featuredImageFile)}
                        alt="Preview upload"
                        className="w-full h-full object-cover"
                      />
                    ) : formData.featuredImagePath ? (
                      <img
                        src={formData.featuredImagePath}
                        alt="Current cover"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${getGradientClass(formData.gradientId)} flex items-center justify-center p-1`}>
                        <span className="text-[9px] text-white font-bold leading-none select-none text-center">Gradient Fallback</span>
                      </div>
                    )}
                    {(formData.featuredImageFile || formData.featuredImagePath) && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, featuredImageFile: null, featuredImagePath: '' }))}
                        className="absolute inset-0 bg-red-600/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-all duration-200"
                      >
                        Delete Image
                      </button>
                    )}
                  </div>
                </div>

                {/* Preset gradients pickers */}
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Fallback Gradient Themes</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {presetGradients.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, gradientId: g.id }))}
                        className={`relative h-12 rounded-xl bg-gradient-to-br ${g.css} shadow-sm border-2 overflow-hidden flex items-end p-2 cursor-pointer transition-all duration-200 ${formData.gradientId === g.id
                          ? 'border-blue-600 scale-102 ring-2 ring-blue-100'
                          : 'border-transparent hover:scale-101'
                          }`}
                      >
                        <span className="text-[9px] text-white font-bold leading-none select-none drop-shadow-xs">
                          {g.name}
                        </span>
                        {formData.gradientId === g.id && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-white text-blue-600 rounded-full flex items-center justify-center">
                            <Check size={9} strokeWidth={4} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gallery Image uploading */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Project Gallery Upload</label>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-4">
                  <div>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleGalleryChange}
                      className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full"
                    />
                  </div>

                  {/* List of current + new uploads */}
                  {((formData.existingGallery && formData.existingGallery.length > 0) || formData.galleryFiles.length > 0) ? (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                      {/* Existing image paths */}
                      {formData.existingGallery && formData.existingGallery.map((imgUrl, idx) => (
                        <div key={`exist-${idx}`} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white group shadow-sm">
                          <img src={imgUrl} alt={`gallery-exist-${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingGalleryImage(imgUrl)}
                            className="absolute top-1 right-1 p-0.5 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors shadow-sm"
                            title="Remove image"
                          >
                            <X size={10} strokeWidth={3} />
                          </button>
                        </div>
                      ))}

                      {/* New local files */}
                      {formData.galleryFiles.map((file, idx) => (
                        <div key={`new-${idx}`} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white group shadow-sm ring-1 ring-blue-500/30">
                          <img src={URL.createObjectURL(file)} alt={`gallery-new-${idx}`} className="w-full h-full object-cover" />
                          <span className="absolute bottom-0.5 left-0.5 bg-blue-600 text-white text-[8px] font-bold px-1 rounded-sm shadow-xs">NEW</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveNewGalleryImage(idx)}
                            className="absolute top-1 right-1 p-0.5 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors shadow-sm"
                            title="Remove file"
                          >
                            <X size={10} strokeWidth={3} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic">No gallery images uploaded yet.</p>
                  )}
                </div>
              </div>

              {/* Rich text Content */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Article Content Body <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="blog-content"
                  value={formData.content}
                  onChange={(e) => {
                    setFormData({ ...formData, content: e.target.value });
                    if (e.target.value.trim()) hideError(document.getElementById('blog-content'));
                  }}
                  placeholder="Write your article body content, support HTML markup..."
                  rows={8}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm leading-relaxed"
                />
              </div>

              {/* SEO Configurations */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-4">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Meta & SEO Configuration</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">SEO Title Tag</label>
                    <input
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder="Title for search engine indexing..."
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">SEO Description Tag</label>
                    <input
                      type="text"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                      placeholder="Meta summary snippet for search indexing..."
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : currentPost ? 'Save Changes' : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Preview blog post */}
      {isPreviewOpen && currentPost && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full border border-blue-100">
                {currentPost.category}
              </span>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Header block (Featured banner or fallback gradient) */}
              <div className="relative h-56 w-full flex items-center justify-center p-6 text-center text-white shadow-inner bg-slate-900 overflow-hidden">
                {currentPost.featuredImage ? (
                  <>
                    <img
                      src={currentPost.featuredImage}
                      alt={currentPost.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 backdrop-brightness-75 pointer-events-none" />
                  </>
                ) : (
                  <div className={`absolute inset-0 bg-gradient-to-br ${getGradientClass(currentPost.gradientId)}`} />
                )}

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight z-10 max-w-lg drop-shadow-md select-none">
                  {currentPost.title}
                </h2>
              </div>

              {/* Author & Date metadata details */}
              <div className="p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-4 gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm shadow-inner">
                      {(currentPost.createdBy?.name || 'A').split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{currentPost.createdBy?.name || 'Administrator'}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{currentPost.createdBy?.email || 'admin@solyug.com'}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {new Date(currentPost.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${currentPost.status === 'Published' ? 'bg-emerald-500' : currentPost.status === 'Draft' ? 'bg-amber-500' : 'bg-slate-400'
                        }`} />
                      {currentPost.status}
                    </div>
                  </div>
                </div>

                {/* Short Description summary */}
                {currentPost.shortDescription && (
                  <div className="bg-slate-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Teaser summary</p>
                    <p className="text-sm font-semibold text-slate-800 italic leading-relaxed">{currentPost.shortDescription}</p>
                  </div>
                )}

                {/* Article body content */}
                <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {currentPost.content}
                </div>

                {/* Gallery showcase */}
                {currentPost.gallery && currentPost.gallery.length > 0 && (
                  <div className="space-y-2 pt-4 border-t border-slate-100">
                    <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Project Gallery</h5>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {currentPost.gallery.map((imgUrl, idx) => (
                        <a
                          key={idx}
                          href={imgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="aspect-video rounded-lg overflow-hidden border border-slate-200/60 shadow-sm hover:scale-102 hover:shadow-md transition-all bg-white"
                        >
                          <img src={imgUrl} alt={`gallery-slide-${idx}`} className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Article SEO tags summary */}
                {(currentPost.seoTitle || currentPost.seoDescription) && (
                  <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">Index SEO configuration</span>
                    {currentPost.seoTitle && <p className="text-slate-700"><strong>Title tag:</strong> {currentPost.seoTitle}</p>}
                    {currentPost.seoDescription && <p className="text-slate-700"><strong>Description meta:</strong> {currentPost.seoDescription}</p>}
                  </div>
                )}

                {/* Tags and terms */}
                {currentPost.tags && currentPost.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-slate-100">
                    {currentPost.tags.map((t, idx) => (
                      <span key={idx} className="text-xs bg-slate-50 border border-slate-100 text-slate-500 px-2.5 py-1 rounded-lg">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Preview modal action buttons */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-5 py-2.5 bg-slate-600 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
