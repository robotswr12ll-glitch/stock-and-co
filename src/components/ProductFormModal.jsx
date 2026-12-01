import { useEffect, useState } from 'react';
import Modal from './Modal';
import { CATEGORIES } from '../data/seedProducts';
import { buildImageUrl, generateBarcode } from '../utils/product';

const EMPTY_FORM = {
  name: '',
  price: '',
  quantity: '',
  category: CATEGORIES[0],
  expirationDate: '',
  barcode: '',
  description: '',
  imageUrl: '',
  discount: 0,
};

/**
 * Add/Edit product form. Required fields (name, price, quantity) are validated
 * client-side and highlighted on failed submit. Blank barcode/image auto-generate.
 */
export default function ProductFormModal({ product, onSave, onClose }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Pre-fill when editing an existing product.
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name ?? '',
        price: product.price ?? '',
        quantity: product.quantity ?? '',
        category: product.category ?? CATEGORIES[0],
        expirationDate: product.expirationDate ?? '',
        barcode: product.barcode ?? '',
        description: product.description ?? '',
        imageUrl: product.imageUrl ?? '',
        discount: product.discount ?? 0,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [product]);

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    const price = Number(form.price);
    if (form.price === '' || !Number.isFinite(price) || price <= 0)
      next.price = 'Enter a price greater than 0';
    const qty = Number(form.quantity);
    if (form.quantity === '' || !Number.isInteger(qty) || qty < 0)
      next.quantity = 'Enter a whole number ≥ 0';
    const discount = Number(form.discount);
    if (form.discount !== '' && (!Number.isFinite(discount) || discount < 0 || discount > 100))
      next.discount = 'Discount must be 0–100';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const name = form.name.trim();
    onSave({
      name,
      price: Number(form.price),
      quantity: Number(form.quantity),
      category: form.category,
      expirationDate: form.expirationDate || null,
      barcode: form.barcode.trim() || generateBarcode(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || buildImageUrl(name),
      discount: Math.min(100, Math.max(0, Number(form.discount) || 0)),
    });
  };

  const fieldLabel = (text, required) => (
    <label className="field-label mb-1">
      {text} {required && <span className="text-muted">*</span>}
    </label>
  );

  const fieldError = (field) =>
    errors[field] ? <p className="mt-1 text-xs text-muted">{errors[field]}</p> : null;

  return (
    <Modal title={isEdit ? 'Edit Product' : 'New product'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {fieldLabel('Name', true)}
          <input
            type="text"
            className={`input ${errors.name ? 'input-error' : ''}`}
            value={form.name}
            onChange={setField('name')}
            placeholder="e.g. Organic Bananas"
          />
          {fieldError('name')}
        </div>

        <div>
          {fieldLabel('Price (USD)', true)}
          <input
            type="number"
            step="0.01"
            min="0"
            className={`input ${errors.price ? 'input-error' : ''}`}
            value={form.price}
            onChange={setField('price')}
            placeholder="0.00"
          />
          {fieldError('price')}
        </div>

        <div>
          {fieldLabel('Quantity', true)}
          <input
            type="number"
            step="1"
            min="0"
            className={`input ${errors.quantity ? 'input-error' : ''}`}
            value={form.quantity}
            onChange={setField('quantity')}
            placeholder="0"
          />
          {fieldError('quantity')}
        </div>

        <div>
          {fieldLabel('Category')}
          <select className="input" value={form.category} onChange={setField('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          {fieldLabel('Expiration date')}
          <input
            type="date"
            className="input"
            value={form.expirationDate || ''}
            onChange={setField('expirationDate')}
          />
        </div>

        <div>
          {fieldLabel('Barcode / SKU')}
          <input
            type="text"
            className="input"
            value={form.barcode}
            onChange={setField('barcode')}
            placeholder="Auto-generated if blank"
          />
        </div>

        <div>
          {fieldLabel('Discount %')}
          <input
            type="number"
            step="1"
            min="0"
            max="100"
            className={`input ${errors.discount ? 'input-error' : ''}`}
            value={form.discount}
            onChange={setField('discount')}
          />
          {fieldError('discount')}
        </div>

        <div className="sm:col-span-2">
          {fieldLabel('Image URL')}
          <input
            type="url"
            className="input"
            value={form.imageUrl}
            onChange={setField('imageUrl')}
            placeholder="Auto-built from the product name if blank"
          />
        </div>

        <div className="sm:col-span-2">
          {fieldLabel('Description')}
          <textarea
            className="input min-h-20 resize-y"
            value={form.description}
            onChange={setField('description')}
            placeholder="A sentence or two about the product…"
          />
        </div>

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? 'Save Changes' : 'New product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
