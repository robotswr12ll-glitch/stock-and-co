import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Moon, PackageOpen, Pencil, Plus, Sun, Trash2 } from 'lucide-react';
import Logo from '../components/Logo';
import ConfirmDialog from '../components/ConfirmDialog';
import ProductFormModal from '../components/ProductFormModal';
import { useProducts } from '../context/ProductContext';
import { useTheme } from '../context/ThemeContext';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency } from '../utils/format';

function StockStatus({ quantity }) {
  if (quantity <= 0) {
    return <span className="admin-stock admin-stock-out">Out of Stock</span>;
  }
  if (quantity < 5) {
    return (
      <span className="admin-stock admin-stock-low">
        Low Stock <span className="admin-stock-count">· {quantity}</span>
      </span>
    );
  }
  return (
    <span className="admin-stock admin-stock-in">
      In Stock <span className="admin-stock-count">· {quantity}</span>
    </span>
  );
}

function AdminToast({ message, visible }) {
  return (
    <div role="status" className={`admin-toast ${visible ? 'admin-toast-visible' : ''}`}>
      {message}
    </div>
  );
}

/** Route "/admin" — inventory management. No auth by design (demo). */
export default function Admin() {
  const { products, addProduct, updateProduct, deleteProduct, restock } = useProducts();
  const { theme, toggleTheme } = useTheme();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const lowStockCount = products.filter(
    (product) => product.quantity > 0 && product.quantity < 5
  ).length;
  const outOfStockCount = products.filter((product) => product.quantity <= 0).length;
  const inventoryValue = products.reduce(
    (total, product) => total + product.price * product.quantity,
    0
  );

  const notify = (message) => {
    toast.custom((t) => <AdminToast message={message} visible={t.visible} />, {
      duration: 4000,
    });
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const openDelete = (product, trigger) => {
    setDeleteTarget({
      product,
      anchorRect: trigger.getBoundingClientRect(),
      trigger,
    });
  };

  const handleSave = (fields) => {
    if (editing) {
      updateProduct(editing.id, fields);
    } else {
      addProduct({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...fields });
    }
    notify('Product saved');
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.product.id);
    notify('Product deleted');
    setDeleteTarget(null);
  };

  const handleRestock = (product) => {
    restock(product.id, 10);
    notify(`Restocked ${product.name} (+10)`);
  };

  const stats = [
    { label: 'Total products', value: products.length },
    { label: 'Inventory value', value: formatCurrency(inventoryValue) },
    {
      label: 'Low stock count',
      value: lowStockCount,
      valueClass: lowStockCount > 0 ? 'admin-stat-amber' : '',
    },
    {
      label: 'Out of stock count',
      value: outOfStockCount,
      valueClass: outOfStockCount > 0 ? 'admin-stat-red' : '',
    },
  ];

  return (
    <div className="page-shell admin-page">
      <header className="admin-header">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo size={32} />
            <span className="truncate text-base font-semibold tracking-tight sm:text-lg">
              Stock &amp; Co
            </span>
            <span className="admin-label shrink-0">Admin</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="header-icon-button"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link to="/" className="admin-back-link" aria-label="Back to Shop">
              <ArrowLeft size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Back to Shop</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="page-title">Inventory</h1>
            <p className="admin-subtitle mt-3 text-sm font-light">
              {products.length} {products.length === 1 ? 'product' : 'products'} in catalog
            </p>
          </div>
          <button type="button" onClick={openAdd} className="admin-primary-button">
            <Plus size={16} aria-hidden="true" />
            New product
          </button>
        </div>

        <section
          className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          aria-label="Inventory summary"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="admin-stat-card">
              <p className="admin-stat-label section-label">{stat.label}</p>
              <p
                className={`admin-stat-value mt-4 font-semibold tracking-tight tabular-nums ${stat.valueClass || ''}`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {products.length === 0 ? (
          <section className="admin-empty-card mt-7">
            <div className="admin-empty-art">
              <PackageOpen size={44} strokeWidth={1.2} aria-hidden="true" />
            </div>
            <h2 className="mt-7 text-xl font-semibold tracking-tight">Nothing here yet</h2>
            <p className="mt-2 text-sm font-light text-muted">
              Add your first product to get started.
            </p>
            <button type="button" onClick={openAdd} className="admin-primary-button mt-7">
              <Plus size={16} aria-hidden="true" />
              Add product
            </button>
          </section>
        ) : (
          <section className="admin-table-card mt-7" aria-label="Product catalog">
            <div className="admin-table-scroll">
              <table className="w-full min-w-[980px] text-left text-sm">
                <colgroup>
                  <col className="w-[40%]" />
                  <col className="w-[13%]" />
                  <col className="w-[15%]" />
                  <col className="w-[17%]" />
                  <col className="w-[7%]" />
                  <col className="w-[8%]" />
                </colgroup>
                <thead className="admin-table-head">
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Discount</th>
                    <th scope="col" className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="admin-table-row">
                      <td>
                        <div className="flex items-center gap-4">
                          <img
                            src={product.imageUrl}
                            alt=""
                            onError={handleImageError}
                            className="admin-product-image"
                          />
                          <div className="min-w-0">
                            <p className="admin-product-name truncate font-medium">{product.name}</p>
                            <p className="mt-1.5 truncate font-mono text-xs text-muted">
                              {product.barcode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs text-muted">{product.category}</td>
                      <td>
                        {product.discount > 0 ? (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="admin-price-discounted font-medium">
                              {formatCurrency(effectivePrice(product))}
                            </span>
                            <span className="text-xs text-muted line-through">
                              {formatCurrency(product.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="admin-product-name font-medium">
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <StockStatus quantity={product.quantity} />
                          <button
                            type="button"
                            onClick={() => handleRestock(product)}
                            title="Quick restock: add 10 units"
                            aria-label={`Restock ${product.name} by 10`}
                            className="admin-restock-button"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td>
                        {product.discount > 0 ? (
                          <span className="admin-discount-chip">−{product.discount}%</span>
                        ) : (
                          <span className="text-muted" aria-label="No discount">—</span>
                        )}
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="admin-icon-button admin-edit-button"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={(event) => openDelete(product, event.currentTarget)}
                            aria-label={`Delete ${product.name}`}
                            className="admin-icon-button admin-delete-button"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {formOpen && (
        <ProductFormModal
          product={editing}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete ${deleteTarget.product.name}?`}
          message="This cannot be undone."
          confirmLabel="Delete"
          anchorRect={deleteTarget.anchorRect}
          returnFocus={deleteTarget.trigger}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
