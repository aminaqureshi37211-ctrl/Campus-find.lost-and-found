import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  ImagePlus,
  Info,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, LOCATIONS, MAX_IMAGE_MB } from '../utils/constants';
import { toDateInputValue } from '../utils/helpers';
import { compressImageFile, validateImageFile } from '../utils/image';
import { CATEGORY_IMAGE_KEY, ITEM_IMAGES, getItemImage } from '../utils/itemImages';
import {
  validateDescription,
  validateItemDate,
  validateItemName,
} from '../utils/validation';

const FIELD_IDS = {
  name: 'report-name',
  category: 'report-category',
  location: 'report-location',
  date: 'report-date',
  description: 'report-description',
};

export default function ReportItemPage({ mode = 'lost' }) {
  const isEdit = mode === 'edit';
  const { itemId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { currentUser } = useAuth();
  const { items, addItem, updateItem } = useData();
  const { addToast } = useToast();

  const existing = isEdit ? items.find((item) => item.id === itemId) : null;
  const itemType = isEdit ? existing?.type || 'lost' : mode;
  const isLost = itemType === 'lost';

  const [name, setName] = useState(existing?.name || '');
  const [category, setCategory] = useState(existing?.category || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [location, setLocation] = useState(existing?.location || '');
  const [date, setDate] = useState(existing?.date || toDateInputValue());
  const [uploadedImage, setUploadedImage] = useState(existing?.image || '');
  const [imageKey, setImageKey] = useState(existing?.image ? '' : existing?.imageKey || '');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const today = toDateInputValue();
  const activeImageKey = imageKey || CATEGORY_IMAGE_KEY[category] || 'default';
  const previewSrc = uploadedImage || ITEM_IMAGES[activeImageKey] || ITEM_IMAGES.default;

  if (isEdit && !existing) {
    return (
      <div className="page-stack">
        <EmptyState
          icon={Info}
          title="Report not found"
          description="This listing may have been deleted. Go back to your profile to see your current reports."
          action={
            <Link to="/profile" className="btn btn-primary">
              Back to my profile
            </Link>
          }
        />
      </div>
    );
  }

  if (isEdit && existing && existing.reporterId !== currentUser?.id) {
    return (
      <div className="page-stack">
        <EmptyState
          icon={ShieldCheck}
          title="You can only edit your own reports"
          description="This listing was created by another student. You can still view its details or browse other items."
          action={
            <>
              <Link to={`/items/${existing.id}`} className="btn btn-primary">
                View item details
              </Link>
              <Link to="/lost" className="btn btn-outline">
                Browse lost items
              </Link>
            </>
          }
        />
      </div>
    );
  }

  function clearError(field) {
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: '' }));
    if (formError) setFormError('');
  }

  async function processImageFile(file) {
    const fileError = validateImageFile(file);
    if (fileError) {
      setErrors((previous) => ({ ...previous, image: fileError }));
      return;
    }

    setUploading(true);
    setErrors((previous) => ({ ...previous, image: '' }));
    try {
      const compressed = await compressImageFile(file);
      setUploadedImage(compressed);
      setImageKey('');
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        image: error?.message || 'The image could not be processed. Please try another file.',
      }));
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (file) processImageFile(file);
    event.target.value = '';
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);
    if (uploading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  }

  function handleRemoveImage() {
    setUploadedImage('');
    setImageKey('');
    setErrors((previous) => ({ ...previous, image: '' }));
    addToast('Photo removed. A matching illustration will be shown instead.', 'info');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      name: validateItemName(name),
      category: category ? '' : 'Please choose a category.',
      location: location ? '' : `Please choose the ${isLost ? 'last seen' : 'found'} location.`,
      date: validateItemDate(date, isLost ? 'lost' : 'found'),
      description: validateDescription(description),
    };

    setErrors((previous) => ({ ...previous, ...nextErrors }));
    setFormError('');

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const payload = {
      name: name.trim(),
      category,
      description: description.trim(),
      location,
      date,
      image: uploadedImage || '',
      imageKey: uploadedImage ? '' : activeImageKey,
    };

    if (isEdit) {
      const result = updateItem(existing.id, payload);
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      addToast('Your report has been updated successfully.', 'success');
      navigate(`/items/${existing.id}`);
      return;
    }

    const result = addItem(itemType, payload);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    addToast(
      isLost
        ? 'Lost item reported! It is now visible on the Lost Items page.'
        : 'Found item reported! Fellow students have been notified.',
      'success',
    );
    navigate(`/items/${result.item.id}`);
  }

  const copy = isEdit
    ? {
        eyebrow: 'Update listing',
        title: 'Edit Report',
        description:
          'Refine the details of your listing. Changes are saved immediately and existing claims are kept.',
        submitLabel: 'Save changes',
      }
    : isLost
      ? {
          eyebrow: 'Report a lost item',
          title: 'Report a Lost Item',
          description:
            'Share a few details about what went missing. Clear descriptions help classmates recognise your item quickly.',
          submitLabel: 'Submit lost report',
        }
      : {
          eyebrow: 'Report a found item',
          title: 'Report a Found Item',
          description:
            'Thanks for helping! Tell us what you found and where. The campus community will be notified right away.',
          submitLabel: 'Submit found report',
        };

  const cancelPath = isEdit ? `/items/${existing.id}` : isLost ? '/lost' : '/found';

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link to={cancelPath} className="btn btn-ghost">
            <ArrowLeft size={17} />
            Cancel
          </Link>
        }
      />

      <div className="report-grid">
        <form className="panel report-form-card" onSubmit={handleSubmit} noValidate>
          <div className="panel-head">
            <div>
              <h2>{isEdit ? 'Listing details' : isLost ? 'Lost item details' : 'Found item details'}</h2>
              <p>Fields marked with an asterisk are required.</p>
            </div>
            <span className={`type-pill type-pill-${isLost ? 'lost' : 'found'} type-pill-static`}>
              {isLost ? 'Lost item' : 'Found item'}
            </span>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="form-stack">
            <div className="form-row form-row-2">
              <Field label="Item name *" htmlFor="report-name" error={errors.name}>
                <input
                  id="report-name"
                  className="form-input"
                  type="text"
                  maxLength={60}
                  placeholder={isLost ? 'e.g. Black leather wallet' : 'e.g. Blue water bottle'}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError('name');
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'report-name-error' : undefined}
                />
              </Field>

              <Field label="Category *" htmlFor="report-category" error={errors.category}>
                <select
                  id="report-category"
                  className="form-select"
                  value={category}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value !== category) setImageKey('');
                    setCategory(value);
                    clearError('category');
                  }}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? 'report-category-error' : undefined}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="form-row form-row-2">
              <Field
                label={isLost ? 'Last seen location *' : 'Found location *'}
                htmlFor="report-location"
                error={errors.location}
              >
                <select
                  id="report-location"
                  className="form-select"
                  value={location}
                  onChange={(event) => {
                    setLocation(event.target.value);
                    clearError('location');
                  }}
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={errors.location ? 'report-location-error' : undefined}
                >
                  <option value="">Select a campus location</option>
                  {LOCATIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label={isLost ? 'Date lost *' : 'Date found *'}
                htmlFor="report-date"
                error={errors.date}
                hint="Today or an earlier date."
              >
                <input
                  id="report-date"
                  className="form-input"
                  type="date"
                  max={today}
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    clearError('date');
                  }}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'report-date-error' : 'report-date-hint'}
                />
              </Field>
            </div>

            <Field
              label="Description *"
              htmlFor="report-description"
              error={errors.description}
              hint="Include colour, brand, contents or unique marks — but avoid details only an owner should confirm."
            >
              <textarea
                id="report-description"
                className="form-textarea"
                rows={5}
                maxLength={600}
                placeholder={
                  isLost
                    ? 'Where did you last use it? What does it look like? Any stickers, scratches or contents?'
                    : 'Where exactly did you find it? What condition is it in? Where is it being kept?'
                }
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearError('description');
                }}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? 'report-description-error' : 'report-description-hint'
                }
              />
            </Field>
            <div className="char-count char-count-inline">{description.length} / 600 characters</div>

            <Field
              label="Item photo"
              htmlFor="report-image"
              optional
              error={errors.image}
              hint={`PNG, JPG, WEBP or GIF up to ${MAX_IMAGE_MB} MB. Photos are resized automatically to save space.`}
            >
              <div
                className={`upload-zone${dragActive ? ' is-dragging' : ''}${errors.image ? ' has-error' : ''}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (!uploading) setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="upload-preview">
                  <img src={previewSrc} alt="Item image preview" />
                </div>
                <div className="upload-content">
                  <span className="upload-icon" aria-hidden="true">
                    <ImagePlus size={22} />
                  </span>
                  <strong>{uploadedImage ? 'Photo added' : 'Add a photo of the item'}</strong>
                  <p>
                    {uploadedImage
                      ? 'Looks clear! You can replace or remove this photo before submitting.'
                      : 'Drag and drop an image here or choose a file. If you skip this, a matching illustration is used.'}
                  </p>
                  <div className="upload-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? <Loader2 size={16} className="spin" /> : <Upload size={16} />}
                      {uploading ? 'Processing image…' : uploadedImage ? 'Replace photo' : 'Choose photo'}
                    </button>
                    {uploadedImage && !uploading && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={handleRemoveImage}>
                        <Trash2 size={16} />
                        Remove photo
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    id="report-image"
                    className="sr-only"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFileChange}
                  />
                </div>
              </div>
            </Field>
          </div>

          <div className="form-actions">
            <Link to={cancelPath} className="btn btn-outline">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-lg" disabled={uploading}>
              {isEdit ? <Save size={18} /> : <Upload size={18} />}
              {uploading ? 'Processing photo…' : copy.submitLabel}
            </button>
          </div>
        </form>

        <aside className="report-aside">
          <div className="tip-card tip-card-stack">
            <div className="tip-card-head">
              <span className="tip-card-icon" aria-hidden="true">
                <Sparkles size={19} />
              </span>
              <strong>Tips for a helpful report</strong>
            </div>
            <ul className="tip-list">
              <li>
                <Camera size={17} aria-hidden="true" />
                <span>Add a clear, well-lit photo if you have one.</span>
              </li>
              <li>
                <MapPin size={17} aria-hidden="true" />
                <span>Be specific about the campus location and time.</span>
              </li>
              <li>
                <Info size={17} aria-hidden="true" />
                <span>Mention unique details: stickers, scratches, contents or colours.</span>
              </li>
              <li>
                <ShieldCheck size={17} aria-hidden="true" />
                <span>Never include PINs, passwords or bank card details.</span>
              </li>
            </ul>
          </div>

          <div className="panel side-info-panel">
            <h3>What happens after you submit?</h3>
            <p>
              {isEdit
                ? 'Your changes go live straight away. The listing keeps its original ID, views and claims.'
                : isLost
                  ? 'Your report appears immediately on the Lost Items page. Other students receive a notification and can contact you through the admin claim process if they find it.'
                  : 'Your report appears immediately on the Found Items page and fellow students are notified. Anyone who thinks it is theirs can submit a claim for admin review.'}
            </p>
            <p className="side-info-foot">
              You can edit or delete your own reports at any time from your profile.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
