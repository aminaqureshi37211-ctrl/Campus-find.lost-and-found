import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  PackageCheck,
  PackagePlus,
  PackageSearch,
  PlusCircle,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import PageHeader from './PageHeader';
import ItemCard from './ItemCard';
import EmptyState from './EmptyState';
import { useData } from '../../context/DataContext';
import {
  CATEGORIES,
  FOUND_AVAILABILITY_OPTIONS,
  LOCATIONS,
  SORT_OPTIONS,
} from '../../utils/constants';
import { getAvailability } from './StatusBadge';

export default function ItemBrowser({ type = 'lost' }) {
  const isFound = type === 'found';
  const { items, claims } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || searchParams.get('q') || '';

  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch]);

  const typeItems = useMemo(() => items.filter((item) => item.type === type), [items, type]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return typeItems
      .filter((item) => {
        if (!query) return true;
        return (
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query)
        );
      })
      .filter((item) => category === 'all' || item.category === category)
      .filter((item) => location === 'all' || item.location === location)
      .filter((item) => {
        if (!isFound || availability === 'all') return true;
        const status = getAvailability(item, claims);
        if (availability === 'available') return status === 'available';
        if (availability === 'pending') return status === 'under-review';
        if (availability === 'returned') return status === 'returned';
        return true;
      })
      .sort((a, b) => {
        if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
        if (sort === 'name-az') return a.name.localeCompare(b.name);
        if (sort === 'name-za') return b.name.localeCompare(a.name);
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [typeItems, search, category, location, availability, sort, isFound, claims]);

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'all' ||
    location !== 'all' ||
    sort !== 'newest' ||
    (isFound && availability !== 'all');

  function resetFilters() {
    setSearch('');
    setCategory('all');
    setLocation('all');
    setAvailability('all');
    setSort('newest');
    if (urlSearch) setSearchParams({}, { replace: true });
  }

  const copy = isFound
    ? {
        eyebrow: 'Found on campus',
        title: 'Found Items',
        description:
          'See what has been found around campus. Check availability, then open an item to submit a claim.',
        emptyTitle: typeItems.length === 0 ? 'No found items yet' : 'No found items match your filters',
        emptyText:
          typeItems.length === 0
            ? 'When someone reports a found item, it will appear here for the campus community to browse.'
            : 'Try a different spelling, choose another category or location, or reset the filters to see everything.',
        reportTo: '/report/found',
        reportLabel: 'Report a found item',
      }
    : {
        eyebrow: 'Missing on campus',
        title: 'Lost Items',
        description:
          'Browse items reported missing on campus. Use search, category and location filters to find what you are looking for.',
        emptyTitle: typeItems.length === 0 ? 'No lost items yet' : 'No lost items match your filters',
        emptyText:
          typeItems.length === 0
            ? 'Nobody has reported a lost item yet. If something is missing, create the first report.'
            : 'Try a different spelling, choose another category or location, or reset the filters to see everything.',
        reportTo: '/report/lost',
        reportLabel: 'Report a lost item',
      };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <>
            <Link to="/report/lost" className="btn btn-outline">
              <PlusCircle size={17} />
              Report lost
            </Link>
            <Link to="/report/found" className="btn btn-primary">
              <PackagePlus size={17} />
              Report found
            </Link>
          </>
        }
      />

      <section className="filter-panel" aria-label={`Search and filter ${type} items`}>
        <div className="filter-field filter-search">
          <label htmlFor={`${type}-search`}>Search by item name</label>
          <div className="input-wrap has-trailing">
            <Search size={18} aria-hidden="true" />
            <input
              id={`${type}-search`}
              className="form-input"
              type="search"
              placeholder={isFound ? 'e.g. ID card, bottle, book…' : 'e.g. wallet, phone, backpack…'}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        <div className="filter-field">
          <label htmlFor={`${type}-category`}>Category</label>
          <select
            id={`${type}-category`}
            className="form-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor={`${type}-location`}>Location</label>
          <select
            id={`${type}-location`}
            className="form-select"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          >
            <option value="all">All locations</option>
            {LOCATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {isFound && (
          <div className="filter-field">
            <label htmlFor="found-availability">Availability</label>
            <select
              id="found-availability"
              className="form-select"
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
            >
              {FOUND_AVAILABILITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="filter-field">
          <label htmlFor={`${type}-sort`}>Sort by</label>
          <select
            id={`${type}-sort`}
            className="form-select"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost filter-reset" onClick={resetFilters}>
            <RotateCcw size={16} />
            Reset filters
          </button>
        )}
      </section>

      <div className="results-bar" aria-live="polite">
        <p>
          Showing <strong>{filteredItems.length}</strong> of {typeItems.length} {type}{' '}
          item{typeItems.length === 1 ? '' : 's'}
          {search.trim() && (
            <>
              {' '}
              for “<strong>{search.trim()}</strong>”
            </>
          )}
        </p>
        {hasActiveFilters && (
          <button type="button" className="text-btn" onClick={resetFilters}>
            Clear all filters
          </button>
        )}
      </div>

      {filteredItems.length > 0 ? (
        <div className="items-grid">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} claims={claims} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={typeItems.length === 0 ? (isFound ? PackageCheck : PackageSearch) : SearchX}
          title={copy.emptyTitle}
          description={copy.emptyText}
          action={
            <>
              {hasActiveFilters && (
                <button type="button" className="btn btn-outline" onClick={resetFilters}>
                  <RotateCcw size={16} />
                  Reset filters
                </button>
              )}
              <Link to={copy.reportTo} className="btn btn-primary">
                <PlusCircle size={17} />
                {copy.reportLabel}
              </Link>
            </>
          }
        />
      )}
    </div>
  );
}
