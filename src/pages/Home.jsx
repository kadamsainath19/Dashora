import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CategoryTile from '../components/CategoryTile.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { categories, fallbackImage, products, productImage } from '../data.js';
import { getProducts } from '../services/api.js';

export default function Home({ search, setSearch }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [catalogue, setCatalogue] = useState(products);
  const [catalogueError, setCatalogueError] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const query = searchParams.get('q');
    if (query !== null) setSearch(query);
  }, [searchParams, setSearch]);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((items) => {
        if (active) {
          setCatalogue(items);
          setCatalogueError('');
        }
      })
      .catch((error) => {
        if (active) setCatalogueError(`Catalogue API unavailable: ${error.message}`);
      });
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => catalogue.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query) || product.detail.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  }), [catalogue, search, selectedCategory]);

  const showProducts = (category = 'All') => {
    setSelectedCategory(category);
    document.getElementById('popular')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-icon"><Sparkles size={14} /></span> YOUR NEIGHBOURHOOD, ON FAST-FORWARD</div>
          <h1>Everything you need.<br /><span>Before you even wait.</span></h1>
          <p>Fresh groceries, everyday essentials and little cravings — at your door in just 10 minutes.</p>
          <div className="hero-actions"><button className="button button-lime" onClick={() => showProducts()}>Shop now <ArrowRight size={17} /></button><a className="text-link" href="#categories">Explore categories <ArrowDownRight size={16} /></a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>👩🏽</span><span>🧔🏻</span><span>👩🏻</span><span>+</span></div><div><strong>Good things, right around the corner.</strong><small>Local picks · Delivered with care</small></div></div>
        </div>
        <div className="hero-art" aria-label="Fresh groceries ready for delivery">
          <div className="hero-art-halo" />
          <div className="hero-scribble">fresh<br />& fast<span>↗</span></div>
          <motion.div className="hero-photo hero-photo-main" animate={{ y: [0, -8, 0], rotate: [0, 1, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <img src={productImage('photo-1542838132-92c53300491e')} alt="A colourful basket of fresh market produce" onError={(event) => { event.currentTarget.src = fallbackImage('Fresh market picks'); }} />
          </motion.div>
          <motion.div className="hero-photo hero-photo-side" animate={{ y: [0, 8, 0], rotate: [4, 2, 4] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
            <img src={productImage('photo-1547592180-85f173990554')} alt="Fresh ingredients for a quick meal" onError={(event) => { event.currentTarget.src = fallbackImage('Quick meal picks'); }} />
          </motion.div>
          <motion.div className="floating-fruit floating-orange" animate={{ y: [0, -11, 0], rotate: [0, 15, 0] }} transition={{ duration: 4, repeat: Infinity }}><img src={productImage('photo-1547514701-42782101795e')} alt="" onError={(event) => { event.currentTarget.src = fallbackImage('Orange'); }} /></motion.div>
          <motion.div className="floating-fruit floating-avocado" animate={{ y: [0, 9, 0], rotate: [0, -9, 0] }} transition={{ duration: 4.7, repeat: Infinity }}><img src={productImage('photo-1523049673857-eb18f1d7b578')} alt="" onError={(event) => { event.currentTarget.src = fallbackImage('Avocado'); }} /></motion.div>
          <div className="delivery-float"><span>⚡</span><div><strong>At your door</strong><small>in about 10 min</small></div><ArrowUpRight size={16} /></div>
          <span className="hero-sparkle sparkle-one">✳</span><span className="hero-sparkle sparkle-two">✳</span>
        </div>
        <div className="hero-bottom-note"><span>01</span> THE GOOD STUFF, CLOSER THAN EVER <span className="note-line" /></div>
      </section>

      <section className="promo-strip">
        <span className="promo-icon">✳</span><p><strong>Fresh picks. Crazy quick delivery.</strong><span> Your neighbourhood's new favourite pit stop.</span></p><button onClick={() => showProducts()}>Find your favourites <ArrowRight size={15} /></button>
      </section>

      <section className="category-section content-section" id="categories">
        <div className="section-heading"><div><span className="eyebrow">A LITTLE BIT OF EVERYTHING</span><h2>Shop by <em>category</em></h2></div><button className="view-all-link" onClick={() => showProducts()}>View all products <ArrowRight size={16} /></button></div>
        <div className="category-grid">{categories.map((category) => <CategoryTile key={category.name} category={category} selected={selectedCategory === category.name} onClick={() => showProducts(category.name)} />)}</div>
      </section>

      <section className="popular-section content-section" id="popular">
        <div className="section-heading product-heading">
          <div><span className="eyebrow">{search ? 'YOUR SEARCH, SORTED' : 'THE NEIGHBOURHOOD FAVOURITES'}</span><h2>{search ? 'Search results' : selectedCategory === 'All' ? <>Popular <em>near you</em></> : <>{selectedCategory} <em>near you</em></>}</h2></div>
          <div className="product-heading-aside"><span>Handpicked for your everyday</span><span className="heading-sparkle">✳</span></div>
        </div>
        {catalogueError && <p className="catalogue-api-error" role="alert">{catalogueError} Start the API server to load the live catalogue.</p>}
        {filteredProducts.length
          ? <div className="product-grid">{filteredProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
          : <div className="empty-search"><span>🔎</span><h3>No quick finds this time</h3><p>Try a different product or category name.</p><button className="button button-dark" onClick={() => { setSearch(''); setSelectedCategory('All'); }}>Clear filters</button></div>}
      </section>

      <section className="bottom-banner">
        <div className="banner-sticker">FRESH<br />ASAP <span>↗</span></div><div><span className="eyebrow">YOUR DAY, A LITTLE EASIER</span><h2>Forgot one thing?<br /><em>We’ve got you.</em></h2><p>From the first cup of chai to the last-minute dinner plan.</p></div><button className="button button-lime" onClick={() => showProducts()}>Shop the good stuff <ArrowRight size={17} /></button>
      </section>
    </main>
  );
}
