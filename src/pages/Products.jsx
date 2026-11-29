import { useState, useEffect } from 'react';
import { triggerGlobalError } from '../utils/errorHandler';
import { useValidation } from '../components/common/ValidationProvider';
import { formatCurrency } from '../utils/pricing';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Check,
  Package,
  Tag,
  Layers,
  IndianRupee,
  AlertCircle,
  Filter,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
  Star,
  RotateCcw,
  Trash,
  GripVertical,
  Download,
  Upload,
  Info,
  Truck
} from 'lucide-react';

export default function Products({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'deleted'

  // Shipping Settings States
  const [isShippingOpen, setIsShippingOpen] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingData, setShippingData] = useState({
    shippingEnabled: false,
    shippingType: 'fixed',
    shippingCharge: 0,
    freeShippingEnabled: false,
    freeShippingMinimum: 0,
    maxShippingCharge: 0,
    applyGSTOnShipping: false,
    shippingGSTRate: 0,
    shippingLabel: 'Shipping',
    estimatedDelivery: '',
    status: 'Active'
  });
  const [isPermanentConfirmOpen, setIsPermanentConfirmOpen] = useState(false);
  const [productToPermanentlyDelete, setProductToPermanentlyDelete] = useState(null);
  const [isSoftDeleteConfirmOpen, setIsSoftDeleteConfirmOpen] = useState(false);

  // CSV Import States
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importStage, setImportStage] = useState('upload'); // 'upload', 'validating', 'preview', 'importing', 'summary'
  const [dragActive, setDragActive] = useState(false);
  const [validationRows, setValidationRows] = useState([]);
  const [importStats, setImportStats] = useState({ totalRows: 0, imported: 0, failed: 0, errors: [] });
  const [productToSoftDelete, setProductToSoftDelete] = useState(null);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [productToRestore, setProductToRestore] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search, Filters & Sorting state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [subcategoryFilter, setSubcategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [gstFilter, setGstFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Active form tab ('general', 'pricing', 'media', 'seo')
  const [formTab, setFormTab] = useState('general');

  // Preview active image index
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Form input state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    shortDescription: '',
    fullDescription: '',
    SKU: '',
    category: '',
    subcategory: '',
    brand: '',
    price: 0,
    discountPercentage: '0',
    gstPercentage: '18',
    sellingPrice: 0,
    stock: '0',
    status: 'Active',
    isFeatured: false,
    isBestSeller: false,
    isTrending: false,
    seoTitle: '',
    seoDescription: '',
    tagsString: '',
    featuredImageFile: null,
    featuredImagePath: '',
    galleryFiles: [],
    // galleryUrls: [],
    existingGallery: [],
    shippingWeight: '',
    itemDimensions: '',
    materialsUsed: '',
    warranty: '',
    delivery: '',
    returns: '',
    checkout: '',
    isBulkOrderAvailable: false,
    minimumBulkQuantity: 0,
    bulkPrice: 0,
    contactSalesRequired: false,
    allowQuoteRequest: true,
    bulkOrderNote: ''
  });

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [slugError, setSlugError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [canSubmit, setCanSubmit] = useState(true);
  const [newTier, setNewTier] = useState({ minimumQuantity: '', discountType: 'percentage', discountValue: '' });
  const [editTierIdx, setEditTierIdx] = useState(null);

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

  const getStepValidationErrors = (step) => {
    const errors = [];
    if (step === 'general') {
      if (!formData.name?.trim()) errors.push({ field: 'name', msg: 'Product Name is required.' });
      if (!formData.SKU?.trim()) errors.push({ field: 'SKU', msg: 'SKU identifier is required.' });
      if (!formData.slug?.trim()) errors.push({ field: 'slug', msg: 'Slug URL is required.' });
      if (!formData.category) errors.push({ field: 'category', msg: 'Category is required.' });
      // if (!formData.subcategory) errors.push({ field: 'subcategory', msg: 'Subcategory is required.' });

      const stockVal = parseInt(formData.stock);
      if (isNaN(stockVal) || stockVal < 0 || stockVal > 100000 || formData.stock === '') {
        errors.push({ field: 'stock', msg: 'Stock Quantity must be between 0 and 100,000.' });
      }

      if (!formData.status) errors.push({ field: 'status', msg: 'Product Status is required.' });
      if (!formData.shortDescription?.trim()) errors.push({ field: 'shortDescription', msg: 'Short Description is required.' });
      if (!formData.fullDescription?.trim()) errors.push({ field: 'fullDescription', msg: 'Full Description is required.' });

      if (formData.isBulkOrderAvailable) {
        const minQty = parseInt(formData.minimumBulkQuantity);
        if (isNaN(minQty) || minQty < 1 || formData.minimumBulkQuantity === '') {
          errors.push({ field: 'minimumBulkQuantity', msg: 'Minimum Bulk Quantity must be at least 1 unit when bulk order is enabled.' });
        }
        if (formData.bulkPrice !== '') {
          const bp = parseFloat(formData.bulkPrice);
          if (isNaN(bp) || bp < 0) {
            errors.push({ field: 'bulkPrice', msg: 'Bulk Price must be a positive number.' });
          }
        }
      }
    }

    if (step === 'pricing') {
      const priceVal = parseFloat(formData.price);
      if (isNaN(priceVal) || priceVal <= 0 || formData.price === '') {
        errors.push({ field: 'price', msg: 'MRP Price must be greater than 0.' });
      }
    }

    if (step === 'media') {
      if (
        !formData.featuredImageFile &&
        !formData.featuredImagePath?.trim()
      ) {
        errors.push({
          field: "featuredImage",
          msg: "At least one product image is required."
        });
      }
    }

    if (step === 'seo') {
      if (!formData.seoTitle?.trim()) errors.push({ field: 'seoTitle', msg: 'Meta Title is required.' });
    }

    return errors;
  };

  const isStepValidUpTo = (tabName) => {
    const tabs = ['general', 'pricing', 'media', 'seo'];
    const idx = tabs.indexOf(tabName);
    for (let i = 0; i < idx; i++) {
      if (getStepValidationErrors(tabs[i]).length > 0) {
        return false;
      }
    }
    return true;
  };

  const isCurrentStepValid = () => {
    return getStepValidationErrors(formTab).length === 0;
  };

  const handleNextStep = () => {
    const errors = getStepValidationErrors(formTab);
    if (errors.length > 0) {
      const errMap = {};
      errors.forEach(e => {
        errMap[e.field] = e.msg;
      });
      setValidationErrors(errMap);

      triggerGlobalError({
        title: 'Validation Required',
        message: errors[0].msg,
        status: 422,
        isCritical: false
      });

      // Focus on the first invalid field
      setTimeout(() => {
        const firstErrorField = errors[0].field;
        const el = document.getElementById(`field-${firstErrorField}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus();
        }
      }, 100);

      return;
    }

    const tabs = ['general', 'pricing', 'media', 'seo'];
    const nextIdx = tabs.indexOf(formTab) + 1;
    if (nextIdx < tabs.length) {
      setFormTab(tabs[nextIdx]);
      if (tabs[nextIdx] === 'seo') {
        setCanSubmit(false);
        setTimeout(() => setCanSubmit(true), 400);
      }
      setValidationErrors({});
      clearAllErrors();
    }
  };

  const handlePrevStep = () => {
    const tabs = ['general', 'pricing', 'media', 'seo'];
    const prevIdx = tabs.indexOf(formTab) - 1;
    if (prevIdx >= 0) {
      setFormTab(tabs[prevIdx]);
      setValidationErrors({});
      clearAllErrors();
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    clearAllErrors();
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

  // Load categories, subcategories and brands catalogs
  const loadCatalogs = async () => {
    try {
      const token = localStorage.getItem('adminToken');

      const catResponse = await fetch('/api/categories?limit=100&status=Active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const catData = await catResponse.json();
      if (catResponse.ok) setCategories(catData.categories || []);

      const subResponse = await fetch('/api/subcategories?limit=200&status=Active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const subData = await subResponse.json();
      if (subResponse.ok) setSubcategories(subData.subcategories || []);

      const brandResponse = await fetch('/api/brands?limit=100&status=Active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const brandData = await brandResponse.json();
      if (brandResponse.ok) setBrands(brandData.brands || []);
    } catch (err) {
      console.error('Failed to pre-load catalogs:', err.message);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      // if (subcategoryFilter !== 'All') params.append('subcategory', subcategoryFilter);
      if (activeTab === 'deleted' || statusFilter === 'Deleted') {
        params.append('showDeleted', 'true');
      } else if (statusFilter !== 'All') {
        params.append('status', statusFilter);
      }
      if (gstFilter !== 'All') params.append('gstPercentage', gstFilter);
      params.append('sortBy', sortBy);
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      const response = await fetch(`/api/products?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve products list.');
      }

      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchShippingSettings = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/shipping/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success && data.settings) {
        setShippingData({
          shippingEnabled: data.settings.shippingEnabled || false,
          shippingType: data.settings.shippingType || 'fixed',
          shippingCharge: data.settings.shippingCharge || 0,
          freeShippingEnabled: data.settings.freeShippingEnabled || false,
          freeShippingMinimum: data.settings.freeShippingMinimum || 0,
          maxShippingCharge: data.settings.maxShippingCharge || 0,
          applyGSTOnShipping: data.settings.applyGSTOnShipping || false,
          shippingGSTRate: data.settings.shippingGSTRate || 0,
          shippingLabel: data.settings.shippingLabel || 'Shipping',
          estimatedDelivery: data.settings.estimatedDelivery || '',
          status: data.settings.status || 'Active'
        });
      }
    } catch (err) {
      console.error('Failed to retrieve shipping settings:', err);
    }
  };

  const handleSaveShippingSettings = async () => {
    setShippingLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      if (shippingData.shippingEnabled) {
        if (shippingData.shippingCharge === undefined || shippingData.shippingCharge === null || shippingData.shippingCharge === '') {
          throw new Error('Shipping charge is required when shipping is enabled.');
        }
        if (Number(shippingData.shippingCharge) < 0) {
          throw new Error('Shipping charge cannot be negative.');
        }
        if (shippingData.shippingType === 'percentage' && Number(shippingData.shippingCharge) > 100) {
          throw new Error('Shipping percentage rate cannot exceed 100%.');
        }
      }
      if (shippingData.freeShippingEnabled && Number(shippingData.freeShippingMinimum) < 0) {
        throw new Error('Free shipping minimum order value cannot be negative.');
      }
      if (Number(shippingData.maxShippingCharge) < 0) {
        throw new Error('Maximum shipping charge cannot be negative.');
      }

      const response = await fetch('/api/shipping/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(shippingData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update shipping settings.');
      }
      setSuccess('Shipping settings saved successfully.');
      setIsShippingOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setShippingLoading(false);
    }
  };

  // CSV Import & Export handlers
  const handleDownloadTemplate = async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/products/import/template', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error('Failed to download CSV template');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'products-import-template.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCSVDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleCSVDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv')) {
        setImportFile(file);
      } else {
        setError('Only CSV files are supported.');
      }
    }
  };

  const handleCSVFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.csv')) {
        setImportFile(file);
      } else {
        setError('Only CSV files are supported.');
      }
    }
  };

  const handleValidateCSV = async () => {
    if (!importFile) return;
    setImportStage('validating');
    setError('');

    try {
      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('file', importFile);

      const response = await fetch('/api/products/import?validateOnly=true', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Validation failed. Please verify the CSV format.');
      }

      setValidationRows(data.rows || []);
      setImportStage('preview');
    } catch (err) {
      setError(err.message);
      setImportStage('upload');
    }
  };

  const handleExecuteImport = async () => {
    if (!importFile) return;
    setImportStage('importing');
    setError('');

    try {
      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('file', importFile);

      const response = await fetch('/api/products/import?validateOnly=false', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Import failed.');
      }

      setImportStats({
        totalRows: data.totalRows || 0,
        imported: data.imported || 0,
        failed: data.failed || 0,
        errors: data.errors || []
      });
      setImportStage('summary');

      // Auto-refresh the list
      fetchProducts();
    } catch (err) {
      setError(err.message);
      setImportStage('preview');
    }
  };

  const handleDownloadErrorReport = () => {
    if (!importStats || !importStats.errors || importStats.errors.length === 0) return;

    const headers = 'Row Number,Product Name,SKU,Reason';
    const rows = importStats.errors.map(err =>
      `${escapeCSVField(err.row)},${escapeCSVField(err.name)},${escapeCSVField(err.SKU)},${escapeCSVField(err.reason)}`
    );

    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-import-errors.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const escapeCSVField = (val) => {
    if (val === null || val === undefined) return '';
    let str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      str = `"` + str.replace(/"/g, '""') + `"`;
    }
    return str;
  };

  const handleOpenImportModal = () => {
    setImportFile(null);
    setImportStage('upload');
    setValidationRows([]);
    setImportStats({ totalRows: 0, imported: 0, failed: 0, errors: [] });
    setError('');
    setIsImportModalOpen(true);
  };

  useEffect(() => {
    loadCatalogs();
    fetchShippingSettings();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter, subcategoryFilter, statusFilter, gstFilter, sortBy, currentPage, activeTab]);

  // Pricing calculations inside form
  useEffect(() => {
    const mrp = parseFloat(formData.price) || 0;
    const discount = parseFloat(formData.discountPercentage) || 0;
    const gst = parseInt(formData.gstPercentage) || 18;

    const discountedPrice = mrp - (mrp * discount / 100);
    const selling = discountedPrice + (discountedPrice * gst / 100);

    setFormData(prev => ({
      ...prev,
      sellingPrice: Math.round(selling * 100) / 100
    }));
  }, [formData.price, formData.discountPercentage, formData.gstPercentage]);

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can register products.');
      return;
    }
    if (categories.length === 0 || subcategories.length === 0) {
      alert('Please configure active Categories and Subcategories first.');
      return;
    }

    setCurrentProduct(null);
    setFormTab('general');
    setFormData({
      name: '',
      slug: '',
      shortDescription: '',
      fullDescription: '',
      SKU: `SOL-SKU-${Math.floor(100000 + Math.random() * 900000)}`,
      category: categories[0]?._id || '',
      subcategory: '', // will be set dynamic dependent below
      brand: '',
      price: '',
      discountPercentage: '0',
      gstPercentage: '18',
      sellingPrice: 0,
      stock: '0',
      status: 'Active',
      isFeatured: false,
      isBestSeller: false,
      isTrending: false,
      seoTitle: '',
      seoDescription: '',
      tagsString: '',
      featuredImageFile: null,
      featuredImagePath: '',
      galleryFiles: [],
      // galleryUrls: [],
      existingGallery: [],
      shippingWeight: '',
      itemDimensions: 'N/A',
      materialsUsed: 'Industrial Grade Components',
      warranty: '',
      delivery: '',
      returns: '',
      checkout: '',
      isBulkOrderAvailable: false,
      minimumBulkQuantity: 0,
      bulkPrice: '',
      contactSalesRequired: false,
      allowQuoteRequest: true,
      bulkOrderNote: '',
      isQuantityPricingEnabled: false,
      quantityPricing: []
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    setValidationErrors({});
    setCanSubmit(true);
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  // Set initial dependent subcategory when creating/resetting category
  useEffect(() => {
    if (isFormOpen && !formData.subcategory && formData.category) {
      const allowedSubs = subcategories.filter(s => s.category?._id === formData.category);
      if (allowedSubs.length > 0) {
        setFormData(prev => ({ ...prev, subcategory: allowedSubs[0]._id }));
      }
    }
  }, [isFormOpen, formData.category, subcategories]);

  const handleOpenEdit = (prod) => {
    setCurrentProduct(prod);
    setFormTab('general');
    setFormData({
      name: prod.name,
      slug: prod.slug || '',
      shortDescription: prod.shortDescription || '',
      fullDescription: prod.fullDescription || '',
      SKU: prod.SKU,
      category: prod.category?._id || '',
      subcategory: prod.subcategory?._id || '',
      brand: prod.brand?._id || prod.brand || '',
      price: prod.price,
      discountPercentage: String(prod.discountPercentage || 0),
      gstPercentage: String(prod.gstPercentage || 18),
      sellingPrice: prod.sellingPrice || 0,
      stock: String(prod.stock || 0),
      status: prod.status,
      isFeatured: prod.isFeatured || false,
      isBestSeller: prod.isBestSeller || false,
      isTrending: prod.isTrending || false,
      seoTitle: prod.seoTitle || '',
      seoDescription: prod.seoDescription || '',
      tagsString: prod.tags ? prod.tags.join(', ') : '',
      featuredImageFile: null,
      featuredImagePath: prod.featuredImage || '',
      galleryFiles: [],
      // galleryUrls: prod.gallery || [],
      existingGallery: prod.gallery || [],
      shippingWeight: prod.shippingWeight || '',
      itemDimensions: prod.itemDimensions || '',
      materialsUsed: prod.materialsUsed || 'Industrial Grade Components',
      warranty: prod.warranty || 'Tier-1 Warranty',
      delivery: prod.delivery || 'Safe Delivery',
      returns: prod.returns || 'Easy Returns',
      checkout: prod.checkout || 'Secure Checkout',
      isBulkOrderAvailable: prod.isBulkOrderAvailable || false,
      minimumBulkQuantity: prod.minimumBulkQuantity || 0,
      bulkPrice: prod.bulkPrice !== undefined && prod.bulkPrice !== null ? String(prod.bulkPrice) : '',
      contactSalesRequired: prod.contactSalesRequired || false,
      allowQuoteRequest: prod.allowQuoteRequest !== undefined ? prod.allowQuoteRequest : true,
      bulkOrderNote: prod.bulkOrderNote || '',
      isQuantityPricingEnabled: prod.isQuantityPricingEnabled || false,
      quantityPricing: prod.quantityPricing || []
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    setValidationErrors({});
    setCanSubmit(true);
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setFormData(prev => {
      const nextData = { ...prev, name: val };
      if (!isSlugManuallyEdited || !prev.slug.trim()) {
        nextData.slug = slugify(val);
        setSlugError('');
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
      setSlugError(validateSlug(val));
    }
  };

  const handleOpenPreview = (prod) => {
    setCurrentProduct(prod);
    setActiveImageIdx(0);
    setIsPreviewOpen(true);
  };

  const handleCategoryChange = (e) => {
    const catId = e.target.value;
    const allowedSubs = subcategories.filter(s => s.category?._id === catId);
    setFormData(prev => ({
      ...prev,
      category: catId,
      subcategory: allowedSubs.length > 0 ? allowedSubs[0]._id : ''
    }));
  };

  const handleFeaturedImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;


    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Featured asset must be a valid image format.');
        return;
      }
      setFormData(prev => ({ ...prev, featuredImageFile: file, featuredImagePath: "" }));
    }
  };

  //  img url
  const handleFeaturedImageUrlChange = (e) => {
    const url = e.target.value;

    setFormData(prev => ({
      ...prev,
      featuredImagePath: url,
      featuredImageFile: null,
    }));
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    const valid = files.filter(f => f.type.startsWith('image/'));
    setFormData(prev => ({
      ...prev,
      galleryFiles: [...prev.galleryFiles, ...valid]
    }));
  };

  // gallery-url
  const handleGalleryUrlAdd = (e) => {
    console.log("KEY:", e.key);
    if (e.key !== "Enter") return;

    e.preventDefault();

    const url = e.target.value.trim();

    if (!url) return;

    console.log("Adding URL:", url);

    setFormData(prev => {
      const updated = {
        ...prev,
        existingGallery: [...prev.existingGallery, url]
      };

      // console.log(updated.galleryUrls);

      return updated;
    });

    e.target.value = "";
  };

  // const removeGalleryUrl = (index) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     galleryUrls: prev.galleryUrls.filter((_, i) => i !== index)
  //   }));
  // };

  const calculateFinalPricePreview = (tier) => {
    const base = parseFloat(formData.sellingPrice) || 0;
    const val = parseFloat(tier.discountValue) || 0;
    if (tier.discountType === 'percentage') {
      return Math.max(0, Math.round((base - (base * val / 100)) * 100) / 100);
    }
    return Math.max(0, Math.round(val * 100) / 100);
  };

  const saveTier = () => {
    const qty = parseInt(newTier.minimumQuantity);
    const val = parseFloat(newTier.discountValue);

    if (isNaN(qty) || qty < 1) {
      alert('Minimum Quantity must be at least 1.');
      return;
    }
    if (isNaN(val) || val < 0) {
      alert('Discount value cannot be negative.');
      return;
    }
    if (newTier.discountType === 'percentage' && val > 100) {
      alert('Discount percentage cannot exceed 100%.');
      return;
    }

    const finalPrice = calculateFinalPricePreview(newTier);

    const updatedList = [...(formData.quantityPricing || [])];

    // Check uniqueness for minimumQuantity (excluding current being edited)
    const duplicate = updatedList.find((t, i) => i !== editTierIdx && t.minimumQuantity === qty);
    if (duplicate) {
      alert(`A tier for minimum quantity ${qty} already exists.`);
      return;
    }

    const tierObj = {
      minimumQuantity: qty,
      discountType: newTier.discountType,
      discountValue: val,
      finalPrice
    };

    if (editTierIdx !== null) {
      updatedList[editTierIdx] = tierObj;
      setEditTierIdx(null);
    } else {
      updatedList.push(tierObj);
    }

    // Sort list automatically by minimum quantity
    updatedList.sort((a, b) => a.minimumQuantity - b.minimumQuantity);

    setFormData(prev => ({
      ...prev,
      quantityPricing: updatedList
    }));

    setNewTier({ minimumQuantity: '', discountType: 'percentage', discountValue: '' });
  };

  const handleEditTier = (index) => {
    const tier = formData.quantityPricing[index];
    setNewTier({
      minimumQuantity: String(tier.minimumQuantity),
      discountType: tier.discountType,
      discountValue: String(tier.discountValue)
    });
    setEditTierIdx(index);
  };

  const handleDeleteTier = (index) => {
    const updatedList = (formData.quantityPricing || []).filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      quantityPricing: updatedList
    }));
    if (editTierIdx === index) {
      cancelEditTier();
    }
  };

  const cancelEditTier = () => {
    setEditTierIdx(null);
    setNewTier({ minimumQuantity: '', discountType: 'percentage', discountValue: '' });
  };

  const handleDragStart = (e, index) => {
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDrop = (e, targetIndex) => {
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const list = [...(formData.quantityPricing || [])];
    const [removed] = list.splice(sourceIndex, 1);
    list.splice(targetIndex, 0, removed);

    setFormData(prev => ({
      ...prev,
      quantityPricing: list
    }));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSuccess('');

    // Validate all steps in order
    const steps = ['general', 'pricing', 'media', 'seo'];
    for (const step of steps) {
      const stepErrors = getStepValidationErrors(step);
      if (stepErrors.length > 0) {
        setFormTab(step);
        const errMap = {};
        stepErrors.forEach(err => {
          errMap[err.field] = err.msg;
        });
        setValidationErrors(errMap);

        // Display global validation popup
        triggerGlobalError({
          title: 'Validation Required',
          message: stepErrors[0].msg,
          status: 422,
          isCritical: false
        });

        // Focus on the first invalid field
        setTimeout(() => {
          const firstErrorField = stepErrors[0].field;
          const el = document.getElementById(`field-${firstErrorField}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }, 100);

        return;
      }
    }

    const mrp = parseFloat(formData.price);
    const discount = parseFloat(formData.discountPercentage);
    const stockVal = parseInt(formData.stock);

    setFormLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      const fd = new FormData();
      fd.append('name', formData.name.trim());
      fd.append('slug', formData.slug.trim());
      fd.append('shortDescription', formData.shortDescription.trim());
      fd.append('fullDescription', formData.fullDescription.trim());
      fd.append('SKU', formData.SKU.trim().toUpperCase());
      fd.append('category', formData.category);
      fd.append('subcategory', formData.subcategory);
      fd.append('brand', formData.brand || '');
      fd.append('price', mrp);
      fd.append('discountPercentage', discount);
      fd.append('gstPercentage', parseInt(formData.gstPercentage));
      fd.append('stock', stockVal);
      fd.append('seoTitle', formData.seoTitle.trim());
      fd.append('seoDescription', formData.seoDescription.trim());
      fd.append('shippingWeight', formData.shippingWeight.trim());
      fd.append('itemDimensions', formData.itemDimensions.trim());
      fd.append('materialsUsed', formData.materialsUsed.trim());
      fd.append('warranty', formData.warranty.trim());
      fd.append('delivery', formData.delivery.trim());
      fd.append('returns', formData.returns.trim());
      fd.append('checkout', formData.checkout.trim());

      fd.append('isBulkOrderAvailable', formData.isBulkOrderAvailable);
      fd.append('minimumBulkQuantity', parseInt(formData.minimumBulkQuantity) || 0);
      fd.append('bulkPrice', formData.bulkPrice ? parseFloat(formData.bulkPrice) : '');
      fd.append('contactSalesRequired', formData.contactSalesRequired);
      fd.append('allowQuoteRequest', formData.allowQuoteRequest);
      fd.append('bulkOrderNote', formData.bulkOrderNote.trim());
      fd.append('isQuantityPricingEnabled', formData.isQuantityPricingEnabled);
      fd.append('quantityPricing', JSON.stringify(formData.quantityPricing || []));

      // Super Admin validations on status & features toggling
      const statusToSubmit = isSuperAdmin ? formData.status : (currentProduct?.status || 'Active');
      const featuredToSubmit = isSuperAdmin ? formData.isFeatured : (currentProduct?.isFeatured || false);
      const bestSellerToSubmit = isSuperAdmin ? formData.isBestSeller : (currentProduct?.isBestSeller || false);
      const trendingToSubmit = isSuperAdmin ? formData.isTrending : (currentProduct?.isTrending || false);
      fd.append('status', statusToSubmit);
      fd.append('isFeatured', featuredToSubmit);
      fd.append('isBestSeller', bestSellerToSubmit);
      fd.append('isTrending', trendingToSubmit);

      // Process tags
      const tagsArray = formData.tagsString
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);
      fd.append('tags', JSON.stringify(tagsArray));

      // Featured Image file
      if (formData.featuredImageFile) {
        fd.append("featuredImage", formData.featuredImageFile);
      } else if (formData.featuredImagePath?.trim()) {
        fd.append("featuredImage", formData.featuredImagePath.trim());
      }

      // Gallery attachments
      if (formData.galleryFiles.length > 0) {
        formData.galleryFiles.forEach(file => {
          fd.append("gallery", file);
        });
      }

      // Gallery URLs
      // fd.append(
      //   "galleryUrls",
      //   JSON.stringify(formData.galleryUrls)
      // );
      console.log("existingGallery before submit:", formData.existingGallery);
      // Existing Gallery
      fd.append(
        "existingGallery",
        JSON.stringify(formData.existingGallery)
      );

      const method = currentProduct ? 'PUT' : 'POST';
      const url = currentProduct ? `/api/products/${currentProduct._id}` : '/api/products';

      const response = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: fd
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit product catalog.');
      }

      setSuccess(currentProduct ? `Product "${data.name}" updated successfully.` : `Product "${data.name}" created successfully.`);
      setIsFormOpen(false);
      fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can delete catalog products.');
      return;
    }
    setProductToSoftDelete({ _id: id, name });
    setIsSoftDeleteConfirmOpen(true);
  };

  const executeSoftDelete = async () => {
    if (!productToSoftDelete) return;
    setError('');
    setSuccess('');
    setIsSoftDeleteConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/products/${productToSoftDelete._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete product.');
      }

      setSuccess(`Product "${productToSoftDelete.name}" successfully deleted.`);
      setProductToSoftDelete(null);
      if (currentPage > 1 && products.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchProducts();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestore = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can restore deleted products.');
      return;
    }
    setProductToRestore({ _id: id, name });
    setIsRestoreConfirmOpen(true);
  };

  const executeRestore = async () => {
    if (!productToRestore) return;
    setError('');
    setSuccess('');
    setIsRestoreConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/products/${productToRestore._id}/restore`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore product.');
      }

      setSuccess(`Product "${productToRestore.name}" successfully restored.`);
      setProductToRestore(null);
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerPermanentDelete = (prod) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can permanently delete products.');
      return;
    }
    setProductToPermanentlyDelete(prod);
    setIsPermanentConfirmOpen(true);
  };

  const executePermanentDelete = async () => {
    if (!productToPermanentlyDelete) return;
    setError('');
    setSuccess('');
    setIsPermanentConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/products/${productToPermanentlyDelete._id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to permanently delete product.');
      }

      setSuccess(`Product "${productToPermanentlyDelete.name}" permanently deleted.`);
      setProductToPermanentlyDelete(null);
      if (currentPage > 1 && products.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchProducts();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-2.5">
            <Package className="text-blue-600" size={24} />
            <span>Product Management</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${isSuperAdmin
              ? 'bg-purple-50 text-purple-700 border-purple-100'
              : 'bg-blue-50 text-blue-700 border-blue-100'
              }`}>
              <ShieldAlert size={12} className="text-blue-600" />
              {defaultRole}
            </span>
          </h1>
          <p className="text-sm text-gray-500">Manage, update, price, and catalog Solyug Energy solar products inventory.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm transition-all border border-slate-200 cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
          >
            <Download size={16} className="text-slate-500" />
            Download CSV Template
          </button>
          <button
            onClick={handleOpenImportModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-emerald-100 hover:shadow-lg cursor-pointer shrink-0 whitespace-nowrap animate-in fade-in"
          >
            <Upload size={16} />
            Import Products
          </button>
          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus size={16} />
              New Product
            </button>
          )}
        </div>
      </div>

      {/* Role Warning */}
      <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs ${isSuperAdmin ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-amber-50 text-amber-800 border-amber-100'
        }`}>
        <div className={`w-2 h-2 rounded-full shrink-0 ${isSuperAdmin ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <p className="leading-relaxed">
          {isSuperAdmin
            ? 'Logged in as **Super Admin**: You have full authorization to manage products, pricing, categories, dynamic features, and deletion.'
            : 'Logged in as **Admin**: You can update product names, descriptions, pricing, stock levels, and gallery uploads. Creation, deletion, status edits, and category modifications are locked.'
          }
        </p>
      </div>

      {/* Alerts */}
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

      {/* Tabs */}
      {isSuperAdmin && (
        <div className="flex border-b border-slate-200 gap-2 bg-white px-6 pt-2 rounded-t-2xl border-t border-x border-slate-200/60 shadow-xs overflow-x-auto scrollbar-none whitespace-nowrap">
          <button
            onClick={() => { setActiveTab('active'); setStatusFilter('All'); setCurrentPage(1); }}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 cursor-pointer shrink-0 ${activeTab === 'active'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
          >
            Active Catalog
          </button>
          <button
            onClick={() => { setActiveTab('deleted'); setStatusFilter('Deleted'); setCurrentPage(1); }}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 cursor-pointer shrink-0 ${activeTab === 'deleted'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
          >
            Deleted Products
          </button>
        </div>
      )}

      {/* 🚚 Global Shipping Configuration */}
      <div className="bg-white rounded-2xl border border-gray-250 shadow-xs overflow-hidden transition-all duration-300 mb-6">
        <button
          onClick={() => setIsShippingOpen(!isShippingOpen)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors select-none text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Truck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
                Global Shipping Configuration
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${shippingData.shippingEnabled
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-slate-50 text-slate-500 border-slate-100'
                  }`}>
                  {shippingData.shippingEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {shippingData.shippingEnabled
                  ? `Active charge rule: ${shippingData.shippingType === 'fixed' ? 'Fixed amount' : 'Percentage based'} charge. ${shippingData.freeShippingEnabled ? `Free delivery above ₹${shippingData.freeShippingMinimum}.` : ''}`
                  : 'All checkouts currently calculate flat free shipping (₹0).'}
              </p>
            </div>
          </div>
          <div className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
            <span className="text-xs font-bold text-blue-600 hover:underline">{isShippingOpen ? 'Collapse' : 'Configure Settings'}</span>
          </div>
        </button>

        {isShippingOpen && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 bg-slate-50/40 animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Checkboxes column */}
              <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200/60 shadow-xs">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">Toggle Rules</h4>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shippingData.shippingEnabled}
                    disabled={!isSuperAdmin}
                    onChange={(e) => setShippingData({ ...shippingData, shippingEnabled: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4.5 h-4.5 animate-in"
                  />
                  <span>Enable Shipping Charges</span>
                </label>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shippingData.freeShippingEnabled}
                    disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                    onChange={(e) => setShippingData({ ...shippingData, freeShippingEnabled: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4.5 h-4.5"
                  />
                  <span>Enable Free Shipping Threshold</span>
                </label>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shippingData.applyGSTOnShipping}
                    disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                    onChange={(e) => setShippingData({ ...shippingData, applyGSTOnShipping: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4.5 h-4.5"
                  />
                  <span>Apply GST on Shipping Fee</span>
                </label>
              </div>

              {/* Shipping settings parameters column */}
              <div className="md:col-span-2 space-y-4 bg-white p-5 rounded-xl border border-slate-200/60 shadow-xs">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">Configuration Details</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Charge Type</label>
                    <select
                      value={shippingData.shippingType}
                      disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                      onChange={(e) => setShippingData({ ...shippingData, shippingType: e.target.value })}
                      className="w-full px-4.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50"
                    >
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="percentage">Percentage of Order Value (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Shipping Fee {shippingData.shippingType === 'fixed' ? '(₹)' : '(%)'}
                    </label>
                    <input
                      type="number"
                      value={shippingData.shippingCharge}
                      disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                      min="0"
                      max={shippingData.shippingType === 'percentage' ? '100' : undefined}
                      onChange={(e) => setShippingData({ ...shippingData, shippingCharge: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                    />
                  </div>

                  {shippingData.freeShippingEnabled && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Minimum Order for Free Delivery (₹)</label>
                      <input
                        type="number"
                        value={shippingData.freeShippingMinimum}
                        disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                        min="0"
                        onChange={(e) => setShippingData({ ...shippingData, freeShippingMinimum: e.target.value === '' ? '' : Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                      />
                    </div>
                  )}

                  {shippingData.shippingType === 'percentage' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Max Shipping Charge Cap (₹)</label>
                      <input
                        type="number"
                        value={shippingData.maxShippingCharge}
                        disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                        min="0"
                        placeholder="Unlimited (₹0)"
                        onChange={(e) => setShippingData({ ...shippingData, maxShippingCharge: e.target.value === '' ? '' : Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                      />
                    </div>
                  )}

                  {shippingData.applyGSTOnShipping && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Shipping GST Rate</label>
                      <select
                        value={shippingData.shippingGSTRate}
                        disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                        onChange={(e) => setShippingData({ ...shippingData, shippingGSTRate: Number(e.target.value) })}
                        className="w-full px-4.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                      >
                        <option value={0}>0% GST</option>
                        <option value={5}>5% GST</option>
                        <option value={12}>12% GST</option>
                        <option value={18}>18% GST</option>
                        <option value={28}>28% GST</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Shipping Label (Storefront Name)</label>
                    <input
                      type="text"
                      value={shippingData.shippingLabel}
                      disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                      placeholder="e.g. Shipping / Delivery Charge"
                      onChange={(e) => setShippingData({ ...shippingData, shippingLabel: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Estimated Delivery Message</label>
                    <input
                      type="text"
                      value={shippingData.estimatedDelivery}
                      disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                      placeholder="e.g. 3–5 Business Days"
                      onChange={(e) => setShippingData({ ...shippingData, estimatedDelivery: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Status</label>
                    <select
                      value={shippingData.status}
                      disabled={!isSuperAdmin || !shippingData.shippingEnabled}
                      onChange={(e) => setShippingData({ ...shippingData, status: e.target.value })}
                      className="w-full px-4.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>

                {isSuperAdmin && (
                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={handleSaveShippingSettings}
                      disabled={shippingLoading}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {shippingLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Save Shipping Settings'}
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full font-semibold"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setSubcategoryFilter('All'); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none text-xs cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>

            <select
              value={subcategoryFilter}
              disabled={categoryFilter === 'All'}
              onChange={(e) => { setSubcategoryFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none text-xs cursor-pointer disabled:opacity-50"
            >
              <option value="All">All Subcategories</option>
              {subcategories
                .filter(s => s.category?._id === categoryFilter)
                .map(s => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                const val = e.target.value;
                setStatusFilter(val);
                if (val === 'Deleted') {
                  setActiveTab('deleted');
                } else if (activeTab === 'deleted') {
                  setActiveTab('active');
                }
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none text-xs cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Out of Stock">Out of Stock</option>
              {isSuperAdmin && <option value="Deleted">Deleted Products</option>}
            </select>

            <select
              value={gstFilter}
              onChange={(e) => { setGstFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none text-xs cursor-pointer"
            >
              <option value="All">All GST rates</option>
              <option value="5">GST 5%</option>
              <option value="12">GST 12%</option>
              <option value="18">GST 18%</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none text-xs cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A-Z</option>
              <option value="price_asc">MRP: Low-High</option>
              <option value="price_desc">MRP: High-Low</option>
              <option value="selling_asc">Selling: Low-High</option>
              <option value="selling_desc">Selling: High-Low</option>
              <option value="stock_desc">Stock: High-Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Listing Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600 mb-3" size={24} />
            <p className="text-sm">Fetching catalog list...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  {activeTab !== 'deleted' ? (
                    <>
                      <th className="p-4 w-20">Image</th>
                      <th className="p-4">Product Details</th>
                      <th className="p-4">SKU / Category</th>
                      <th className="p-4 text-right">Pricing (MRP / Selling)</th>
                      <th className="p-4 w-28 text-center">Stock</th>
                      <th className="p-4 w-28">Status</th>
                      <th className="p-4 w-32 text-right">Actions</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4 w-20">Image</th>
                      <th className="p-4">Product Details</th>
                      <th className="p-4">SKU</th>
                      <th className="p-4">Category &amp; Subcategory</th>
                      <th className="p-4">Deleted Date</th>
                      <th className="p-4">Deleted By</th>
                      <th className="p-4 w-28">Product Status</th>
                      <th className="p-4 w-32 text-right">Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 group transition-colors text-slate-700">

                    {/* Featured Cover preview */}
                    <td className="p-4">
                      {prod.featuredImage ? (
                        <img
                          src={prod.featuredImage}
                          alt={prod.name}
                          className="w-12 h-12 object-cover rounded-lg border border-slate-200 shadow-inner"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                          <ImageIcon size={18} />
                        </div>
                      )}
                    </td>

                    {/* Details */}
                    <td className="p-4 max-w-xs">
                      <div className="flex items-center gap-1.5">
                        {prod.isFeatured && (
                          <span className="p-0.5 bg-amber-50 text-amber-500 border border-amber-200 rounded-md shadow-xs" title="Featured product">
                            <Star size={12} fill="currentColor" />
                          </span>
                        )}
                        <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {prod.name}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-1">{prod.shortDescription}</p>
                    </td>

                    {activeTab !== 'deleted' ? (
                      <>
                        {/* SKU & Category */}
                        <td className="p-4 text-xs">
                          <span className="font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 block w-max uppercase">{prod.SKU}</span>
                          <div className="flex flex-wrap gap-1 mt-1 text-slate-400 items-center">
                            <span>{prod.category?.name || 'Unlinked'}</span>
                            <span>&rarr;</span>
                            <span>{prod.subcategory?.name || 'Unlinked'}</span>
                          </div>
                        </td>

                        {/* Pricing */}
                        <td className="p-4 text-right text-xs">
                          <div className="text-slate-400 line-through flex items-center justify-end gap-0.5">
                            {formatCurrency(prod.price)}
                          </div>
                          <div className="font-bold text-slate-900 flex items-center justify-end gap-0.5 mt-0.5 text-sm">
                            {formatCurrency(prod.sellingPrice || 0)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Disc: {prod.discountPercentage}% | GST: {prod.gstPercentage}%
                          </div>
                        </td>

                        {/* Stock */}
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${prod.stock <= 5 ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}>
                            {prod.stock.toLocaleString('en-IN')}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${prod.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : prod.status === 'Out of Stock'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-slate-100 text-slate-500'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${prod.status === 'Active' ? 'bg-emerald-500' : prod.status === 'Out of Stock' ? 'bg-rose-500' : 'bg-slate-400'
                              }`} />
                            {prod.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenPreview(prod)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                              title="Preview Product"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              onClick={() => handleOpenEdit(prod)}
                              className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                              title="Edit Details"
                            >
                              <Edit size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(prod._id, prod.name)}
                              disabled={!isSuperAdmin}
                              className={`p-1.5 rounded-lg transition-all ${isSuperAdmin
                                ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                : 'text-slate-200 cursor-not-allowed opacity-50'
                                }`}
                              title={isSuperAdmin ? 'Delete Product' : 'Delete (Super Admin Only)'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        {/* SKU */}
                        <td className="p-4 text-xs">
                          <span className="font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 block w-max uppercase">{prod.SKU}</span>
                        </td>

                        {/* Category & Subcategory */}
                        <td className="p-4 text-xs">
                          <div className="flex flex-wrap gap-1 text-slate-600 items-center">
                            <span>{prod.category?.name || 'Unlinked'}</span>
                            <span>&rarr;</span>
                            <span>{prod.subcategory?.name || 'Unlinked'}</span>
                          </div>
                        </td>

                        {/* Deleted Date */}
                        <td className="p-4 text-xs text-slate-500">
                          {prod.deletedAt ? new Date(prod.deletedAt).toLocaleString('en-IN') : 'N/A'}
                        </td>

                        {/* Deleted By */}
                        <td className="p-4 text-xs">
                          {prod.deletedBy ? (
                            <div>
                              <div className="font-semibold text-slate-800">{prod.deletedBy.name}</div>
                              <div className="text-[10px] text-slate-400">{prod.deletedBy.email}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-mono text-[10px]">N/A</span>
                          )}
                        </td>

                        {/* Product Status */}
                        <td className="p-4">
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              Soft Deleted
                            </span>
                            <div className="text-[10px] text-slate-400">Orig: {prod.status}</div>
                          </div>
                        </td>

                        {/* Actions for deleted products */}
                        <td className="p-4 text-right text-xs">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenPreview(prod)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                              title="Preview Product"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              onClick={() => handleRestore(prod._id, prod.name)}
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                              title="Restore Product"
                            >
                              <RotateCcw size={16} />
                            </button>

                            <button
                              onClick={() => triggerPermanentDelete(prod)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                              title="Permanently Delete"
                            >
                              <Trash size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <Package className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="font-semibold text-sm">No products found matching filters.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
            <span className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="font-semibold text-slate-700">{totalItems}</span> items
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === 1 ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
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
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === totalPages ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Create & Edit Product form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                {currentProduct ? `Edit Product: ${currentProduct.name}` : 'Create New Product'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs: Step Navigation Progress */}
            <div className="flex items-center border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50/50 px-5 py-3 gap-2 overflow-x-auto">
              {['general', 'pricing', 'media', 'seo'].map((tab, idx, arr) => {
                const isTabUnlocked = isStepValidUpTo(tab);
                const isCurrent = formTab === tab;
                return (
                  <div key={tab} className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!isTabUnlocked}
                      onClick={() => {
                        setFormTab(tab);
                        if (tab === 'seo') {
                          setCanSubmit(false);
                          setTimeout(() => setCanSubmit(true), 400);
                        }
                        setValidationErrors({});
                        clearAllErrors();
                      }}
                      className={`capitalize transition-all focus:outline-none px-3 py-1.5 rounded-lg font-bold ${isCurrent
                        ? 'bg-blue-600 text-white shadow-sm'
                        : isTabUnlocked
                          ? 'hover:text-blue-600 text-slate-700 cursor-pointer'
                          : 'text-slate-300 cursor-not-allowed'
                        }`}
                    >
                      {tab}
                    </button>
                    {idx < arr.length - 1 && (
                      <span className="text-slate-300 font-normal">→</span>
                    )}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">

              {/* Tab 1: General Details */}
              {formTab === 'general' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Product Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="field-name"
                        type="text"
                        value={formData.name}
                        onChange={handleNameChange}
                        placeholder="e.g. Monocrystalline Alpha Cell"
                        className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.name ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        SKU identifier <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="field-SKU"
                        type="text"
                        value={formData.SKU}
                        onChange={(e) => setFormData({ ...formData, SKU: e.target.value })}
                        placeholder="SOL-AL-01"
                        className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono uppercase ${validationErrors.SKU ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Slug URL <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="field-slug"
                      type="text"
                      value={formData.slug}
                      onChange={handleSlugChange}
                      placeholder="e.g. monocrystalline-alpha-cell"
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono ${validationErrors.slug || slugError ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                        }`}
                      required
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      This slug will be used in the URL.
                    </p>
                    {(validationErrors.slug || slugError) && (
                      <p className="text-xs text-rose-500 mt-1 font-semibold">
                        {validationErrors.slug || slugError}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Category Parent <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="field-category"
                        value={formData.category}
                        onChange={handleCategoryChange}
                        className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer ${validationErrors.category ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map(c => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Subcategory <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="field-subcategory"
                        value={formData.subcategory}
                        disabled={!formData.category}
                        onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                        className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer disabled:opacity-50 ${validationErrors.subcategory ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}

                      >
                        <option value="">Select Subcategory</option>
                        {subcategories
                          .filter(s => s.category?._id === formData.category)
                          .map(s => (
                            <option key={s._id} value={s._id}>{s.name}</option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Brand
                      </label>
                      <select
                        id="field-brand"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer ${validationErrors.brand ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                      >
                        <option value="">Select Brand</option>
                        {brands.map(b => (
                          <option key={b._id} value={b._id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Stock Quantity <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="field-stock"
                        type="number"
                        min="0"
                        max="100000"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        placeholder="100"
                        className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.stock ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Product Status <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="field-status"
                        value={formData.status}
                        disabled={!isSuperAdmin}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer disabled:bg-slate-50 disabled:text-slate-400 ${validationErrors.status ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end pb-2 gap-2 sm:col-span-2">
                      <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.isFeatured}
                            disabled={!isSuperAdmin}
                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                          Featured Product
                        </label>
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.isBestSeller}
                            disabled={!isSuperAdmin}
                            onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                          Best Seller
                        </label>
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.isTrending}
                            disabled={!isSuperAdmin}
                            onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                          Trending Product
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Short summary description <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="field-shortDescription"
                      type="text"
                      value={formData.shortDescription}
                      onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                      placeholder="Brief teaser details for grids..."
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.shortDescription ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                        }`}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Full Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="field-fullDescription"
                      value={formData.fullDescription}
                      onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                      placeholder="Detailed specifications, descriptions..."
                      rows={5}
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.fullDescription ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                        }`}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Shipping Weight
                      </label>
                      <input
                        type="text"
                        value={formData.shippingWeight}
                        onChange={(e) => setFormData({ ...formData, shippingWeight: e.target.value })}
                        placeholder="e.g. 1.5 kg"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Item Dimensions
                      </label>
                      <input
                        type="text"
                        value={formData.itemDimensions}
                        onChange={(e) => setFormData({ ...formData, itemDimensions: e.target.value })}
                        placeholder="e.g. 1640 x 992 x 35 mm"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Materials Used
                      </label>
                      <input
                        type="text"
                        value={formData.materialsUsed}
                        onChange={(e) => setFormData({ ...formData, materialsUsed: e.target.value })}
                        placeholder="e.g. Industrial Grade"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t border-slate-100 pt-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Warranty Badge
                      </label>
                      <input
                        type="text"
                        value={formData.warranty}
                        onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                        placeholder="e.g. Tier-1 Warranty"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Delivery Badge
                      </label>
                      <input
                        type="text"
                        value={formData.delivery}
                        onChange={(e) => setFormData({ ...formData, delivery: e.target.value })}
                        placeholder="e.g. Safe Delivery"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Returns Badge
                      </label>
                      <input
                        type="text"
                        value={formData.returns}
                        onChange={(e) => setFormData({ ...formData, returns: e.target.value })}
                        placeholder="e.g. Easy Returns"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Checkout Badge
                      </label>
                      <input
                        type="text"
                        value={formData.checkout}
                        onChange={(e) => setFormData({ ...formData, checkout: e.target.value })}
                        placeholder="e.g. Secure Checkout"
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  {/* Bulk Order Settings */}
                  <div className="border-t border-slate-100 pt-4 mt-4 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bulk Order Settings</h4>

                    <div className="flex items-center pb-2">
                      <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-705 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={formData.isBulkOrderAvailable}
                          onChange={(e) => setFormData({ ...formData, isBulkOrderAvailable: e.target.checked })}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                        />
                        Enable Bulk Order
                      </label>
                    </div>

                    {formData.isBulkOrderAvailable && (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Minimum Quantity <span className="text-red-500">*</span>
                            </label>
                            <input
                              id="field-minimumBulkQuantity"
                              type="number"
                              min="1"
                              value={formData.minimumBulkQuantity}
                              onChange={(e) => setFormData({ ...formData, minimumBulkQuantity: e.target.value })}
                              placeholder="100"
                              className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.minimumBulkQuantity ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                                }`}
                              required={formData.isBulkOrderAvailable}
                            />
                            {validationErrors.minimumBulkQuantity && (
                              <p className="text-xs text-rose-500 mt-1 font-semibold">{validationErrors.minimumBulkQuantity}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Bulk Price (Optional)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm font-semibold">₹</span>
                              <input
                                id="field-bulkPrice"
                                type="number"
                                min="0"
                                value={formData.bulkPrice}
                                onChange={(e) => setFormData({ ...formData, bulkPrice: e.target.value })}
                                placeholder="450"
                                className={`w-full pl-8 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.bulkPrice ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                                  }`}
                              />
                            </div>
                            {validationErrors.bulkPrice && (
                              <p className="text-xs text-rose-500 mt-1 font-semibold">{validationErrors.bulkPrice}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex items-center">
                            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-750 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={formData.contactSalesRequired}
                                onChange={(e) => setFormData({ ...formData, contactSalesRequired: e.target.checked })}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                              />
                              Contact Sales Required
                            </label>
                          </div>

                          <div className="flex items-center">
                            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-750 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={formData.allowQuoteRequest}
                                onChange={(e) => setFormData({ ...formData, allowQuoteRequest: e.target.checked })}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                              />
                              Allow Quote Request
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                            Bulk Order Note (Optional)
                          </label>
                          <textarea
                            value={formData.bulkOrderNote}
                            onChange={(e) => setFormData({ ...formData, bulkOrderNote: e.target.value })}
                            placeholder="e.g. Bulk pricing available for orders above 100 units."
                            rows={2}
                            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Pricing Logic configurations */}
              {formTab === 'pricing' && (
                <div className="space-y-5 bg-slate-50 p-6 rounded-2xl border border-slate-200/50">
                  <div className="flex items-center gap-2 text-slate-800 pb-2 border-b border-slate-200/60">
                    <IndianRupee className="text-blue-600" size={18} />
                    <span className="font-bold text-xs uppercase tracking-wider">Catalogue Pricing Logic</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        MRP Price <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 text-slate-400" size={14} />
                        <input
                          id="field-price"
                          type="number"
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          placeholder="e.g. 50000"
                          className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none text-sm bg-white font-semibold ${validationErrors.price ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                            }`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Discount percentage (%)</label>
                      <div className="relative">
                        <input
                          id="field-discountPercentage"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.discountPercentage}
                          onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
                          placeholder="e.g. 10"
                          className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none text-sm bg-white font-semibold ${validationErrors.discountPercentage ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                            }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        GST percentage rate <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="field-gstPercentage"
                        value={formData.gstPercentage}
                        onChange={(e) => setFormData({ ...formData, gstPercentage: e.target.value })}
                        className={`w-full px-4 py-3 border rounded-xl focus:outline-none text-sm bg-white cursor-pointer font-semibold ${validationErrors.gstPercentage ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                          }`}
                        required
                      >
                        <option value="5">GST 5%</option>
                        <option value="12">GST 12%</option>
                        <option value="18">GST 18%</option>
                      </select>
                    </div>
                  </div>

                  {/* Read-Only final selling price */}
                  <div id="field-sellingPrice" className={`p-4 rounded-xl flex items-center justify-between ${validationErrors.sellingPrice ? 'bg-rose-50 border border-rose-200' : 'bg-blue-50 border border-blue-100'
                    }`}>
                    <div>
                      <span className={`text-xs font-bold block uppercase tracking-wider ${validationErrors.sellingPrice ? 'text-rose-700' : 'text-blue-700'
                        }`}>
                        Final Selling Price (Auto Calculated)
                      </span>
                      <p className={`text-[10px] mt-0.5 ${validationErrors.sellingPrice ? 'text-rose-500' : 'text-blue-500'
                        }`}>
                        Calculated as: [MRP - Discount%] + GST%
                      </p>
                    </div>
                    <div className={`text-2xl font-black flex items-center gap-1 ${validationErrors.sellingPrice ? 'text-rose-700' : 'text-blue-700'
                      }`}>
                      <IndianRupee size={20} />
                      <span>{formatCurrency(formData.sellingPrice).replace('₹', '')}</span>
                    </div>
                  </div>

                  {/* Quantity Pricing Section */}
                  <div className="border-t border-slate-200/60 pt-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="field-isQuantityPricingEnabled"
                        checked={formData.isQuantityPricingEnabled}
                        onChange={(e) => setFormData({ ...formData, isQuantityPricingEnabled: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-350 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <label htmlFor="field-isQuantityPricingEnabled" className="text-xs font-bold text-slate-700 cursor-pointer select-none">
                        Enable Quantity Pricing (Bulk Discount Pricing Tiers)
                      </label>
                    </div>

                    {formData.isQuantityPricingEnabled && (
                      <div className="space-y-4 bg-white p-5 rounded-2xl border border-slate-200/70 shadow-sm">
                        <div className="border-b border-slate-100 pb-2">
                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Configure Discount Tiers</h4>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5 leading-normal">
                            Set up tiers where unit prices decrease when customers order higher quantities.
                          </p>
                        </div>

                        {/* Tier Edit/Add form */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 grid grid-cols-1 sm:grid-cols-4 gap-3 relative">
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Min Quantity</label>
                            <input
                              type="number"
                              min="1"
                              value={newTier.minimumQuantity}
                              onChange={(e) => setNewTier({ ...newTier, minimumQuantity: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                              placeholder="e.g. 3"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Discount Type</label>
                            <select
                              value={newTier.discountType}
                              onChange={(e) => setNewTier({ ...newTier, discountType: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white cursor-pointer"
                            >
                              <option value="percentage">Percentage (%)</option>
                              <option value="fixed">Fixed Price (₹)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                              {newTier.discountType === 'percentage' ? 'Percentage (%)' : 'Fixed Unit Price (₹)'}
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={newTier.discountValue}
                              onChange={(e) => setNewTier({ ...newTier, discountValue: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                              placeholder={newTier.discountType === 'percentage' ? 'e.g. 5' : 'e.g. 950'}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Preview Price</label>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-slate-800">
                                {formatCurrency(calculateFinalPricePreview(newTier))}
                              </span>
                              <div className="flex gap-1.5">
                                {editTierIdx !== null && (
                                  <button
                                    type="button"
                                    onClick={cancelEditTier}
                                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded text-[10px] font-bold transition-all"
                                  >
                                    Cancel
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={saveTier}
                                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-bold transition-all"
                                >
                                  {editTierIdx !== null ? 'Update' : 'Add Tier'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* List of Tiers */}
                        {formData.quantityPricing && formData.quantityPricing.length > 0 ? (
                          <div className="border border-slate-100 rounded-xl overflow-hidden">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-500 border-b border-slate-100">
                                  <th className="py-2 px-3 w-10 text-center">Drag</th>
                                  <th className="py-2 px-3">Min Qty</th>
                                  <th className="py-2 px-3">Type</th>
                                  <th className="py-2 px-3">Discount Value</th>
                                  <th className="py-2 px-3">Unit Price (Final)</th>
                                  <th className="py-2 px-3 text-center w-20">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {formData.quantityPricing.map((tier, idx) => (
                                  <tr
                                    key={idx}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, idx)}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, idx)}
                                    className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group cursor-move"
                                  >
                                    <td className="py-2 px-3 text-center text-slate-300">
                                      <div className="flex items-center justify-center">
                                        <GripVertical size={13} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                                      </div>
                                    </td>
                                    <td className="py-2 px-3 font-bold text-slate-700">{tier.minimumQuantity}+ Units</td>
                                    <td className="py-2 px-3 font-semibold text-slate-500 capitalize">{tier.discountType}</td>
                                    <td className="py-2 px-3 font-semibold text-slate-600">
                                      {tier.discountType === 'percentage' ? `${tier.discountValue}%` : `₹${tier.discountValue}`}
                                    </td>
                                    <td className="py-2 px-3 font-black text-emerald-600">
                                      {formatCurrency(tier.finalPrice)}
                                    </td>
                                    <td className="py-2 px-3 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => handleEditTier(idx)}
                                          className="p-1 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded transition-colors"
                                        >
                                          <Edit size={12} />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteTier(idx)}
                                          className="p-1 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded transition-colors"
                                        >
                                          <Trash2 size={12} />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div className="p-2 bg-slate-50/50 border-t border-slate-100 text-[9px] text-slate-400 font-medium">
                              💡 Drag rows using the handle to manually reorder. All pricing tiers automatically sort by quantity when added/edited.
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 text-center text-[11px] text-slate-400 font-semibold border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            No bulk pricing tiers added yet. Create one above!
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Media Uploads */}
              {formTab === 'media' && (
                <div className="space-y-5">

                  {/* Single Featured image upload */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Featured Image Cover <span className="text-red-500">*</span>
                    </label>
                    <div id="field-featuredImage" className={`flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-xl border ${validationErrors.featuredImage ? 'border-rose-500 ring-rose-500 ring-1' : 'border-slate-200/50'
                      }`}>
                      <div className="flex-1 w-full">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFeaturedImageChange}
                          className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                      </div>
                      {/* img upload by URL */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Featured Image URL
                        </label>
                        <input
                          type="url"
                          placeholder="add url img here"
                          // value={formData.featuredImagePath}
                          onChange={handleFeaturedImageUrlChange}
                          className="w-full border rounded-lg px-3 py-2"
                        />
                      </div>

                      <div className="w-24 h-16 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center shadow-inner relative group">
                        {formData.featuredImageFile ? (
                          <img src={URL.createObjectURL(formData.featuredImageFile)} alt="Upload Cover" className="w-full h-full object-cover" />
                        ) : formData.featuredImagePath ? (
                          <img src={formData.featuredImagePath} alt="Current Cover" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-slate-400">No Image</span>
                        )}
                        {(formData.featuredImageFile || formData.featuredImagePath) && (
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, featuredImageFile: null, featuredImagePath: '' }))}
                            className="absolute inset-0 bg-red-600/80 opacity-0 group-hover:opacity-100 text-white text-[10px] font-bold transition-all duration-200"
                          >
                            Delete Image
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi gallery upload */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Gallery Showcase</label>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-4">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleGalleryChange}
                        className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                      />
                      {/* url gallery*/}
                      <input
                        type="url"
                        placeholder="Paste Image URL and Press Enter"
                        onKeyDown={handleGalleryUrlAdd}
                        className="w-full border rounded-lg p-2"
                      />


                      {((formData.existingGallery && formData.existingGallery.length > 0) || formData.galleryFiles.length > 0) ? (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                          {formData.existingGallery.map((imgUrl, idx) => (
                            <div key={`exist-${idx}`} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white group shadow-sm">
                              <img src={imgUrl} alt={`gallery-${idx}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, existingGallery: prev.existingGallery.filter(url => url !== imgUrl) }))}
                                className="absolute top-1 right-1 p-0.5 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
                              >
                                <X size={9} strokeWidth={4} />
                              </button>
                            </div>
                          ))}

                          {formData.galleryFiles.map((file, idx) => (
                            <div key={`new-${idx}`} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white group shadow-sm ring-1 ring-blue-500/30">
                              <img src={URL.createObjectURL(file)} alt={`gallery-new-${idx}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, galleryFiles: prev.galleryFiles.filter((_, i) => i !== idx) }))}
                                className="absolute top-1 right-1 p-0.5 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
                              >
                                <X size={9} strokeWidth={4} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 italic">No gallery files selected.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: SEO Configurations */}
              {formTab === 'seo' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      SEO Title Tag <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="field-seoTitle"
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder="Title for search engines index..."
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.seoTitle ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                        }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                      SEO Meta Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="field-seoDescription"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                      placeholder="Product teaser summary for indexing snippet..."
                      rows={3}
                      className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${validationErrors.seoDescription ? 'border-rose-500 ring-rose-500 ring-1 focus:ring-rose-500' : 'border-slate-200'
                        }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Tags (Comma separated)</label>
                    <input
                      type="text"
                      value={formData.tagsString}
                      onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                      placeholder="panels, solar, hybrid-optimizer"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Submit Controls */}
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center gap-3">
                <div>
                  {formTab !== 'general' && (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      Previous
                    </button>
                  )}
                  {formTab === 'general' && (
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="flex gap-2.5">
                  {formTab !== 'seo' ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className={`px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5 ${!isCurrentStepValid() ? 'opacity-50' : ''
                        }`}
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={formLoading || !canSubmit}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all flex items-center gap-1.5"
                    >
                      {formLoading ? <RefreshCw size={14} className="animate-spin" /> : currentProduct ? 'Save Changes' : 'Create Product'}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: CSV Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                {importStage === 'upload' && 'Import Products via CSV'}
                {importStage === 'validating' && 'Validating CSV file'}
                {importStage === 'preview' && 'Import Preview & Validation'}
                {importStage === 'importing' && 'Importing Products'}
                {importStage === 'summary' && 'Import Summary'}
              </h3>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* STAGE 1: Upload / Drag & Drop */}
              {importStage === 'upload' && (
                <div className="space-y-6">
                  <div
                    onDragEnter={handleCSVDrag}
                    onDragOver={handleCSVDrag}
                    onDragLeave={handleCSVDrag}
                    onDrop={handleCSVDrop}
                    onClick={() => document.getElementById('csv-file-input').click()}
                    className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer group text-center ${dragActive
                      ? 'border-blue-500 bg-blue-50/30'
                      : importFile
                        ? 'border-emerald-500 bg-emerald-50/10'
                        : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-blue-500'
                      }`}
                  >
                    <input
                      id="csv-file-input"
                      type="file"
                      accept=".csv"
                      onChange={handleCSVFileChange}
                      className="hidden"
                    />
                    <Upload className={`mb-4 transition-colors group-hover:text-blue-500 ${importFile ? 'text-emerald-500' : 'text-slate-400'}`} size={42} />
                    {importFile ? (
                      <div>
                        <p className="text-sm font-bold text-slate-800">{importFile.name}</p>
                        <p className="text-xs text-slate-450 mt-1 font-semibold">{(importFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm font-bold text-slate-700">Drag & drop your CSV file here, or click to browse</p>
                        <p className="text-xs text-slate-400 mt-1.5 font-semibold">Supported format: CSV UTF-8. Max file size: 20 MB.</p>
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <AlertCircle size={15} /> {error}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 2: Validating Loader */}
              {importStage === 'validating' && (
                <div className="py-12 text-center space-y-4 max-w-sm mx-auto">
                  <RefreshCw className="animate-spin text-blue-600 mx-auto" size={32} />
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-slate-800">Validating records...</h4>
                    <p className="text-xs text-slate-450 font-medium leading-normal">
                      We are parsing the CSV and checking for duplicate SKUs, category references, and pricing configurations.
                    </p>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-blue-600 h-1.5 rounded-full animate-[pulse_1s_infinite]" style={{ width: '100%' }}></div>
                  </div>
                </div>
              )}

              {/* STAGE 3: Preview validation results */}
              {importStage === 'preview' && (
                <div className="space-y-5 flex flex-col h-full max-h-[60vh]">
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs flex justify-between items-center text-blue-800 shrink-0">
                    <div className="flex items-center gap-2 font-semibold">
                      <Info size={15} />
                      <span>
                        Validation complete: found {validationRows.filter(r => r.isValid).length} valid rows and {validationRows.filter(r => !r.isValid).length} invalid rows out of {validationRows.length} total.
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="sticky top-0 bg-slate-50 z-10">
                        <tr className="text-[10px] font-black uppercase text-slate-500 border-b border-slate-100">
                          <th className="py-2.5 px-4 w-16">Row</th>
                          <th className="py-2.5 px-4">Product Name</th>
                          <th className="py-2.5 px-4">SKU</th>
                          <th className="py-2.5 px-4">Category</th>
                          <th className="py-2.5 px-4 text-right">Price</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4 w-60">Validation Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {validationRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-400">{row.rowNumber}</td>
                            <td className="py-2.5 px-4 font-semibold text-slate-700 line-clamp-1">{row.name}</td>
                            <td className="py-2.5 px-4 font-mono font-bold uppercase text-slate-650">{row.SKU || <span className="text-slate-350 italic text-[10px]">Auto</span>}</td>
                            <td className="py-2.5 px-4 text-slate-500 font-semibold">{row.category}</td>
                            <td className="py-2.5 px-4 text-right font-bold text-slate-750">{formatCurrency(row.price)}</td>
                            <td className="py-2.5 px-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${row.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500'
                                }`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-4">
                              {row.isValid ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  <Check size={11} strokeWidth={3} /> Valid
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100" title={row.errors}>
                                  ❌ {row.errors}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0">
                      <AlertCircle size={15} /> {error}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 4: Importing Loader */}
              {importStage === 'importing' && (
                <div className="py-12 text-center space-y-4 max-w-sm mx-auto">
                  <RefreshCw className="animate-spin text-emerald-600 mx-auto" size={32} />
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-slate-800">Importing valid products...</h4>
                    <p className="text-xs text-slate-450 font-medium leading-normal">
                      Inserting records, auto-generating empty SKU/slug tags, writing inventory log histories, and recording logs.
                    </p>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-600 h-1.5 rounded-full animate-[pulse_1s_infinite]" style={{ width: '100%' }}></div>
                  </div>
                </div>
              )}

              {/* STAGE 5: Summary */}
              {importStage === 'summary' && (
                <div className="space-y-6 text-center py-6 max-w-lg mx-auto animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 animate-bounce">
                    <CheckCircle2 size={36} />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-black text-slate-900">Import Process Completed!</h3>
                    <p className="text-xs text-slate-500 font-semibold leading-normal">
                      The catalog lists have been updated. Products are now active on the Admin Panel and User Website.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 border border-slate-100 bg-slate-50/50 p-5 rounded-2xl">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Total Rows</span>
                      <span className="text-xl font-black text-slate-800">{importStats.totalRows}</span>
                    </div>
                    <div className="space-y-1 border-x border-slate-100">
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block">Imported</span>
                      <span className="text-xl font-black text-emerald-600">{importStats.imported}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block">Skipped</span>
                      <span className="text-xl font-black text-rose-600">{importStats.failed}</span>
                    </div>
                  </div>

                  {importStats.failed > 0 && (
                    <div className="space-y-3">
                      <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-xl text-left text-xs text-rose-800">
                        <p className="font-bold flex items-center gap-1.5 mb-1.5">
                          <AlertCircle size={14} /> Skipped {importStats.failed} invalid rows
                        </p>
                        <p className="font-medium text-[11px] leading-relaxed">
                          Some rows failed validation rules (e.g. duplicate SKUs, missing values, or invalid categories). Download the CSV report below to fix them.
                        </p>
                      </div>

                      <button
                        onClick={handleDownloadErrorReport}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        <Download size={14} />
                        Download Error Report (.csv)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
              {importStage === 'upload' && (
                <>
                  <button
                    onClick={() => setIsImportModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleValidateCSV}
                    disabled={!importFile}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer disabled:cursor-not-allowed transition-all"
                  >
                    Validate File
                  </button>
                </>
              )}

              {importStage === 'preview' && (
                <>
                  <button
                    onClick={() => setImportStage('upload')}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Back to Upload
                  </button>
                  <button
                    onClick={handleExecuteImport}
                    disabled={validationRows.filter(r => r.isValid).length === 0}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-450 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer disabled:cursor-not-allowed transition-all"
                  >
                    Import Valid Rows ({validationRows.filter(r => r.isValid).length})
                  </button>
                </>
              )}

              {importStage === 'summary' && (
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Preview details */}
      {isPreviewOpen && currentProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full border border-blue-100 uppercase tracking-widest font-mono">
                {currentProduct.SKU}
              </span>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">

              {/* Product Cover image preview */}
              <div className="relative h-64 bg-slate-100 border-b border-slate-200 flex items-center justify-center overflow-hidden">
                {currentProduct.featuredImage || (currentProduct.gallery && currentProduct.gallery[activeImageIdx]) ? (
                  <img
                    src={currentProduct.gallery && currentProduct.gallery.length > 0 ? currentProduct.gallery[activeImageIdx] : currentProduct.featuredImage}
                    alt={currentProduct.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-slate-300 flex flex-col items-center gap-2">
                    <ImageIcon size={48} />
                    <span className="text-xs font-bold uppercase tracking-wider">No Product Image</span>
                  </div>
                )}
              </div>

              {/* Multi images gallery selectors */}
              {currentProduct.gallery && currentProduct.gallery.length > 0 && (
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
                  {currentProduct.gallery.map((imgUrl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      className={`w-16 h-12 rounded border overflow-hidden shrink-0 transition-all ${activeImageIdx === i ? 'border-blue-600 scale-102 ring-2 ring-blue-100' : 'border-slate-200'
                        }`}
                    >
                      <img src={imgUrl} alt="gallery thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{currentProduct.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-semibold text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-md">
                      {currentProduct.category?.name || 'Unlinked'}
                    </span>
                    <span className="text-slate-300 text-xs font-bold">&rarr;</span>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-md">
                      {currentProduct.subcategory?.name || 'Unlinked'}
                    </span>
                  </div>
                </div>

                {/* Details layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-slate-100 py-4">
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p><strong>MRP Price:</strong> <span className="text-slate-400 line-through">{formatCurrency(currentProduct.price)}</span></p>
                    <p><strong>Selling Price:</strong> <span className="font-bold text-slate-900 text-sm">{formatCurrency(currentProduct.sellingPrice)}</span></p>
                    <p><strong>Discount applied:</strong> {currentProduct.discountPercentage}%</p>
                    <p><strong>GST category:</strong> {currentProduct.gstPercentage}%</p>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p><strong>Stock Quantity:</strong> <span className="font-bold">{currentProduct.stock.toLocaleString('en-IN')} units</span></p>
                    <p><strong>Status state:</strong> {currentProduct.status}</p>
                    <p><strong>Slug address:</strong> <span className="font-mono text-[10px]">{currentProduct.slug}</span></p>
                  </div>
                </div>

                {/* Summaries */}
                {currentProduct.shortDescription && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Short Summary</span>
                    <p className="text-sm font-semibold text-slate-800 leading-normal">{currentProduct.shortDescription}</p>
                  </div>
                )}

                {currentProduct.fullDescription && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Specifications Details</span>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{currentProduct.fullDescription}</p>
                  </div>
                )}

                {/* SEO Snippets */}
                {(currentProduct.seoTitle || currentProduct.seoDescription) && (
                  <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl text-xs space-y-1.5">
                    <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">Index SEO configuration</span>
                    {currentProduct.seoTitle && <p className="text-slate-700"><strong>Title tag:</strong> {currentProduct.seoTitle}</p>}
                    {currentProduct.seoDescription && <p className="text-slate-700"><strong>Description meta:</strong> {currentProduct.seoDescription}</p>}
                  </div>
                )}

                {/* Tags */}
                {currentProduct.tags && currentProduct.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {currentProduct.tags.map((t, idx) => (
                      <span key={idx} className="text-xs bg-slate-50 border border-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-5 py-2.5 bg-slate-600 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Permanent Delete Confirmation */}
      {isPermanentConfirmOpen && productToPermanentlyDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-600">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Permanent Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you absolutely sure you want to permanently delete <strong>{productToPermanentlyDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This action is <strong>irreversible</strong> and will completely remove the product (SKU: {productToPermanentlyDelete.SKU}) from the system.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsPermanentConfirmOpen(false); setProductToPermanentlyDelete(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executePermanentDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Soft Delete Confirmation */}
      {isSoftDeleteConfirmOpen && productToSoftDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Soft Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to soft-delete <strong>{productToSoftDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will hide the product from active catalogue views. It can be restored later from the Deleted Products tab.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsSoftDeleteConfirmOpen(false); setProductToSoftDelete(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSoftDelete}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Soft Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Restore Confirmation */}
      {isRestoreConfirmOpen && productToRestore && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <RotateCcw size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Product Restoration</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to restore <strong>{productToRestore.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will return the product to the active catalogue and listings.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsRestoreConfirmOpen(false); setProductToRestore(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeRestore}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Restore Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}