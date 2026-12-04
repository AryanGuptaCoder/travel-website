import React, {
  useEffect,
  useMemo,
  useState,
  createContext,
  useContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Heart,
  Hotel,
  MapPin,
  Menu,
  Mountain,
  Plane,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
  Clock,
  Phone,
  Mail,
  Wallet,
  LayoutDashboard,
  Package as PackageIcon,
  ClipboardList,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Eye,
  EyeOff,
} from "lucide-react";
import "./style.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const Auth = createContext(null);
const useAuth = () => useContext(Auth);
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
async function request(path, opts = {}) {
  const token = localStorage.getItem("wanderly_token");
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  const data = await res
    .json()
    .catch(() => ({ message: "Server returned an invalid response" }));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("wanderly_user") || "null"),
  );
  const [loading, setLoading] = useState(
    !!localStorage.getItem("wanderly_token"),
  );
  useEffect(() => {
    if (localStorage.getItem("wanderly_token"))
      request("/auth/me")
        .then((d) => {
          setUser(d.user);
          localStorage.setItem("wanderly_user", JSON.stringify(d.user));
        })
        .catch(() => {
          localStorage.removeItem("wanderly_token");
          localStorage.removeItem("wanderly_user");
          setUser(null);
        })
        .finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const d = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("wanderly_token", d.token);
    localStorage.setItem("wanderly_user", JSON.stringify(d.user));
    setUser(d.user);
    return d.user;
  };
  const register = async (form) => {
    const d = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify(form),
    });
    localStorage.setItem("wanderly_token", d.token);
    localStorage.setItem("wanderly_user", JSON.stringify(d.user));
    setUser(d.user);
    return d.user;
  };
  const logout = () => {
    localStorage.removeItem("wanderly_token");
    localStorage.removeItem("wanderly_user");
    setUser(null);
  };
  return (
    <Auth.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </Auth.Provider>
  );
}
function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  return (
    <header className="header">
      <div className="nav wrap">
        <Link to="/" className="brand">
          <span className="brand-mark">w.</span>
          <span>
            WANDERLY<small>TRAVEL WITH INTENTION</small>
          </span>
        </Link>
        <nav className={mobile ? "nav-links show" : "nav-links"}>
          <Link to="/tours">Explore tours</Link>
          <a href="/#experiences">Experiences</a>
          <Link to="/plan">Plan a trip</Link>
          <a href="/#about">About us</a>
        </nav>
        <div className="nav-actions">
          <Link to="/tours" className="nav-search">
            <Search size={17} />
          </Link>
          {user ? (
            <div className="user-menu">
              <button className="avatar" onClick={() => setOpen(!open)}>
                {user.name?.[0]?.toUpperCase()}
              </button>
              {open && (
                <div className="dropdown">
                  <b>{user.name}</b>
                  <Link
                    to={user.role === "admin" ? "/admin" : "/dashboard"}
                    onClick={() => setOpen(false)}
                  >
                    {user.role === "admin" ? "Admin dashboard" : "My trips"}
                  </Link>
                  <button onClick={logout}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="login-link">
              Log in
            </Link>
          )}
          <Link to="/plan" className="btn btn-dark nav-cta">
            Plan your trip <ArrowUpRight size={15} />
          </Link>
          <button className="mobile-toggle" onClick={() => setMobile(!mobile)}>
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}
const demoImages = [
  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85",
];
function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Link to="/" className="brand brand-light">
            <span className="brand-mark">w.</span>
            <span>
              WANDERLY<small>TRAVEL WITH INTENTION</small>
            </span>
          </Link>
          <p>
            Thoughtfully curated journeys for the curious, the kind-hearted and
            the everywhere-bound.
          </p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/tours">All journeys</Link>
          <Link to="/plan">Custom holidays</Link>
          <a href="/#experiences">Experiences</a>
        </div>
        <div>
          <b>Get in touch</b>
          <a href="mailto:hello@wanderly.travel">hello@wanderly.travel</a>
          <a href="tel:+919876543210">+91 98765 43210</a>
          <span>India · Made for the world</span>
        </div>
        <div>
          <b>Travel notes</b>
          <p>Stories, places and little reasons to go.</p>
          <form
            className="subscribe"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thanks for subscribing!");
            }}
          >
            <input type="email" required placeholder="Your email address" />
            <button aria-label="Subscribe">
              <ArrowRight />
            </button>
          </form>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Wanderly Travel. All rights reserved.</span>
        <span>
          <Link to="/policy">Privacy · Terms · Cancellation</Link>
        </span>
      </div>
    </footer>
  );
}
function TourCard({ tour }) {
  const [liked, setLiked] = useState(false);
  return (
    <article className="tour-card">
      <Link to={`/tours/${tour.slug || tour._id}`} className="tour-image">
        <img src={tour.image} alt={tour.title} />
        <span className="image-tag">{tour.category || "Curated journey"}</span>
      </Link>
      <button
        className={"heart " + (liked ? "liked" : "")}
        onClick={() => setLiked(!liked)}
        aria-label="Save tour"
      >
        <Heart size={18} fill={liked ? "currentColor" : "none"} />
      </button>
      <div className="tour-info">
        <div className="tour-meta">
          <span>
            <MapPin size={13} />
            {tour.destination}
          </span>
          <span>
            <Star size={13} fill="currentColor" />
            {tour.rating || "4.8"} <i>({tour.reviews || "New"})</i>
          </span>
        </div>
        <Link to={`/tours/${tour.slug || tour._id}`}>
          <h3>{tour.title}</h3>
        </Link>
        <p>{tour.shortDescription}</p>
        <div className="tour-bottom">
          <span>
            <Clock size={14} />
            {tour.duration}
          </span>
          <strong>
            From {money(tour.price)}
            <small> / person</small>
          </strong>
        </div>
      </div>
    </article>
  );
}
function Home() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  useEffect(() => {
    request("/packages")
      .then(setTours)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  const featured = tours.filter((x) => x.featured).slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="wrap hero-content">
          <div className="eyebrow light">
            <span></span> THE WORLD, A LITTLE CLOSER
          </div>
          <h1>
            Find your
            <br />
            <em>somewhere.</em>
          </h1>
          <p>
            Not just a holiday. A collection of moments
            <br />
            you'll carry long after you return.
          </p>
          <div className="hero-actions">
            <Link to="/tours" className="btn btn-cream">
              Explore journeys <ArrowUpRight size={16} />
            </Link>
            <Link to="/plan" className="text-link light-link">
              Build your own trip <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-foot">
            <span>01 — CURATED JOURNEYS</span>
            <span>MADE FOR THE MOMENT</span>
          </div>
        </div>
        <div className="hero-side-note">GO WHERE YOU FEEL MOST ALIVE</div>
      </section>
      <section className="search-band">
        <div className="wrap search-panel">
          <div className="search-title">
            <span>START SOMEWHERE</span>
            <b>Where to next?</b>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = "/tours?q=" + encodeURIComponent(q);
            }}
            className="search-form"
          >
            <label>
              <MapPin />
              <span>
                <small>DESTINATION</small>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Where do you want to go?"
                />
              </span>
            </label>
            <div className="search-divider"></div>
            <label>
              <CalendarDays />
              <span>
                <small>WHEN</small>
                <input
                  placeholder="Anytime"
                  onFocus={(e) => (e.target.type = "month")}
                />
              </span>
            </label>
            <button className="btn btn-dark">
              Find a journey <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>
      <section className="section wrap" id="experiences">
        <div className="section-head">
          <div>
            <div className="eyebrow">A FEW GOOD PLACES</div>
            <h2>
              Journeys worth
              <br />
              <em>getting lost in.</em>
            </h2>
          </div>
          <Link to="/tours" className="under-link">
            View all journeys <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="tour-grid">
          {loading ? (
            <div className="loading">Finding beautiful places…</div>
          ) : featured.length ? (
            featured.map((t) => <TourCard key={t._id} tour={t} />)
          ) : (
            <div className="empty">
              Packages are being prepared. Please check back soon.
            </div>
          )}
        </div>
      </section>
      <section className="manifesto">
        <div className="wrap manifesto-inner">
          <div className="manifesto-image">
            <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85" />
          </div>
          <div className="manifesto-copy">
            <div className="eyebrow light">THE WANDERLY WAY</div>
            <h2>
              Travel is not
              <br />
              about the miles.
              <br />
              <em>It's how you feel.</em>
            </h2>
            <p>
              We believe the best journeys leave room for wonder. A slower
              morning. A road you didn't plan to take. A meal you'll talk about
              for years.
            </p>
            <Link to="/plan" className="btn btn-cream">
              Let's make it yours <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section wrap category-section">
        <div className="eyebrow">FOLLOW YOUR FEELING</div>
        <h2>
          What kind of <em>away</em> do you need?
        </h2>
        <div className="category-grid">
          {[
            ["Adventure", "Find your wild", "Mountain"],
            ["Culture", "Go a little deeper", "Culture"],
            ["Relaxation", "Take the long way", "Relaxation"],
            ["Pilgrimage", "A journey within", "Pilgrimage"],
          ].map(([c, s]) => (
            <Link key={c} to={`/tours?category=${c}`} className="category-tile">
              <span>{c.toUpperCase()}</span>
              <b>{s}</b>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="cta-strip">
        <div className="wrap">
          <div>
            <div className="eyebrow light">YOUR NEXT CHAPTER STARTS HERE</div>
            <h2>Somewhere is calling.</h2>
          </div>
          <Link to="/plan" className="btn btn-cream">
            Tell us what you dream of <ArrowUpRight />
          </Link>
        </div>
      </section>
    </>
  );
}
function Tours() {
  const [items, setItems] = useState([]),
    [q, setQ] = useState(
      new URLSearchParams(window.location.search).get("q") || "",
    ),
    [category, setCategory] = useState(
      new URLSearchParams(window.location.search).get("category") || "All",
    ),
    [sort, setSort] = useState("recommended"),
    [max, setMax] = useState(""),
    [min, setMin] = useState(""),
    [minDays, setMinDays] = useState(""),
    [maxDays, setMaxDays] = useState(""),
    [departureCity, setDepartureCity] = useState(""),
    [travelMonth, setTravelMonth] = useState(""),
    [hotelCategory, setHotelCategory] = useState("All"),
    [withFlights, setWithFlights] = useState("All"),
    [groupType, setGroupType] = useState("All");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams({ q, category, sort });
    if (min) p.set("min", min);
    if (max) p.set("max", max);
    if (minDays) p.set("minDays", minDays);
    if (maxDays) p.set("maxDays", maxDays);
    if (departureCity) p.set("departureCity", departureCity);
    if (travelMonth) p.set("travelMonth", travelMonth);
    if (hotelCategory !== "All") p.set("hotelCategory", hotelCategory);
    if (withFlights !== "All") p.set("withFlights", withFlights === "With flights" ? "true" : "false");
    if (groupType !== "All") p.set("groupType", groupType);
    request("/packages?" + p)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, category, sort, min, max, minDays, maxDays, departureCity, travelMonth, hotelCategory, withFlights, groupType]);
  return (
    <main className="page wrap">
      <div className="page-intro">
        <div className="eyebrow">THE COLLECTION</div>
        <h1>
          Go a little <em>further.</em>
        </h1>
        <p>
          Small-group escapes, soul-stirring places and journeys made to stay
          with you.
        </p>
      </div>
      <div className="filters">
        <label className="filter-search">
          <Search />
          <input
            placeholder="Search a place or experience"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {[
            "Adventure",
            "Culture",
            "Relaxation",
            "Pilgrimage",
            "Luxury",
            "Family",
            "Honeymoon",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recommended">Recommended</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
          <option value="duration">Shortest duration</option>
        </select>
        <input aria-label="Minimum budget" type="number" min="0" placeholder="Min budget ₹" value={min} onChange={(e) => setMin(e.target.value)} />
        <input aria-label="Maximum budget" type="number" min="0" placeholder="Max budget ₹" value={max} onChange={(e) => setMax(e.target.value)} />
        <input aria-label="Minimum duration in days" type="number" min="1" placeholder="Min days" value={minDays} onChange={(e) => setMinDays(e.target.value)} />
        <input aria-label="Maximum duration in days" type="number" min="1" placeholder="Max days" value={maxDays} onChange={(e) => setMaxDays(e.target.value)} />
        <input aria-label="Departure city" placeholder="Departure city" value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} />
        <input aria-label="Travel month" type="month" value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)} />
        <select aria-label="Hotel category" value={hotelCategory} onChange={(e) => setHotelCategory(e.target.value)}>
          {["All", "3 Star", "4 Star", "5 Star", "Luxury"].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select aria-label="Flight inclusion" value={withFlights} onChange={(e) => setWithFlights(e.target.value)}>
          {["All", "With flights", "Land only"].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select aria-label="Group type" value={groupType} onChange={(e) => setGroupType(e.target.value)}>
          {["All", "Private", "Group"].map((x) => <option key={x}>{x}</option>)}
        </select>
      </div>
      <div className="results-line">
        {loading ? "Finding journeys…" : `${items.length} journeys to explore`}{" "}
        <span>Prices are per person</span>
      </div>
      <div className="tour-grid listing">
        {items.map((t) => (
          <TourCard key={t._id} tour={t} />
        ))}
      </div>
      {!loading && !items.length && (
        <div className="empty">
          No journeys match those filters. Try another destination or category.
        </div>
      )}
    </main>
  );
}
function TourDetail() {
  const { id } = useParams(),
    [tour, setTour] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    request("/packages/" + id)
      .then(setTour)
      .catch((e) => setError(e.message));
  }, [id]);
  if (error)
    return (
      <main className="page wrap">
        <div className="empty">
          {error} <Link to="/tours">Browse tours</Link>
        </div>
      </main>
    );
  if (!tour) return <div className="loading page">Loading your journey…</div>;
  return (
    <main className="detail-page">
      <div
        className="detail-hero"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(8,34,31,.75),rgba(8,34,31,.05)),url(${tour.image})`,
        }}
      >
        <div className="wrap detail-hero-content">
          <div className="eyebrow light">
            {tour.category} · {tour.country}
          </div>
          <h1>{tour.title}</h1>
          <p>
            <MapPin size={16} />
            {tour.destination} <span>·</span> <Clock size={16} />
            {tour.duration}
          </p>
        </div>
      </div>
      <div className="wrap detail-layout">
        <div className="detail-main">
          <div className="detail-highlights">
            <div>
              <Mountain />
              <b>{tour.difficulty || "Easy"}</b>
              <small>Difficulty</small>
            </div>
            <div>
              <Hotel />
              <b>{tour.hotelCategory || "4 Star"}</b>
              <small>Stay category</small>
            </div>
            <div>
              <Users />
              <b>Up to {tour.maxGroupSize || 12}</b>
              <small>Group size</small>
            </div>
            <div>
              <CalendarDays />
              <b>{tour.bestSeason || "Year round"}</b>
              <small>Best season</small>
            </div>
            <div>
              <Users />
              <b>{Number(tour.availableSeats ?? 0) > 0 ? tour.availableSeats + " seats left" : "Sold Out"}</b>
              <small>Available seats</small>
            </div>
          </div>
          <section className="detail-section">
            <div className="eyebrow">THE EXPERIENCE</div>
            <h2>
              A journey to <em>remember.</em>
            </h2>
            <p>{tour.description || tour.shortDescription}</p>
            <div className="highlights">
              {(tour.highlights || []).map((x) => (
                <span key={x}>
                  <Check size={15} />
                  {x}
                </span>
              ))}
            </div>
          </section>
          <section className="detail-section">
            <div className="eyebrow">YOUR DAYS, BEAUTIFULLY SPENT</div>
            <h2>
              The <em>itinerary.</em>
            </h2>
            <div className="itinerary">
              {(tour.itinerary || []).map((d, i) => (
                <details key={i} open={i === 0}>
                  <summary>
                    <span>DAY {d.day || i + 1}</span>
                    <b>{d.title}</b>
                    <ChevronDown />
                  </summary>
                  <p>{d.description}</p>
                  {d.meals?.length > 0 && (
                    <small>MEALS · {d.meals.join(" / ")}</small>
                  )}
                </details>
              ))}
            </div>
          </section>
          <section className="detail-section split-lists">
            <div>
              <div className="eyebrow">WHAT'S INCLUDED</div>
              <h3>Included</h3>
              {(tour.inclusions || []).map((x) => (
                <p key={x}>
                  <Check size={15} />
                  {x}
                </p>
              ))}
            </div>
            <div>
              <div className="eyebrow">GOOD TO KNOW</div>
              <h3>Not included</h3>
              {(tour.exclusions || []).map((x) => (
                <p key={x}>
                  <X size={15} />
                  {x}
                </p>
              ))}
            </div>
          </section>
        </div>
        <aside className="booking-card">
          <span className="eyebrow">YOUR JOURNEY AWAITS</span>
          <div className="price">
            {money(tour.price)}
            <small> / person</small>
          </div>
          <p>
            Taxes and final availability will be confirmed by our travel team.
          </p>
          {Number(tour.availableSeats ?? 0) > 0 ? (
            <Link to={`/book/${tour._id}`} className="btn btn-dark full">
              Book this journey <ArrowRight size={16} />
            </Link>
          ) : (
            <p className="error" role="status">This journey is sold out. Please check back later.</p>
          )}
          <Link to="/plan" className="custom-link">
            Want to customise? Request a quote
          </Link>
          <div className="booking-note">
            <ShieldCheck /> Secure booking request · No hidden fees
          </div>
        </aside>
      </div>
    </main>
  );
}
function Login() {
  const { login, register, user } = useAuth(),
    nav = useNavigate(),
    [mode, setMode] = useState("login"),
    [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      phone: "",
    }),
    [error, setError] = useState(""),
    [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" }),
    [passwordMessage, setPasswordMessage] = useState(""),
    [passwordError, setPasswordError] = useState(""),
    [passwordSaving, setPasswordSaving] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) nav(user.role === "admin" ? "/admin" : "/dashboard");
  }, [user]);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u =
        mode === "login"
          ? await login(form.email, form.password)
          : await register(form);
      nav(u.role === "admin" ? "/admin" : "/dashboard");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-image">
        <div className="eyebrow light">THE WORLD IS WAITING</div>
        <h2>
          Every journey
          <br />
          begins with a<br />
          <em>hello.</em>
        </h2>
        <p>Come as you are. We'll help you find your way.</p>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <div className="eyebrow">WELCOME TO WANDERLY</div>
          <h1>
            {mode === "login" ? "Good to see you." : "Make yourself at home."}
          </h1>
          <p>
            {mode === "login"
              ? "Sign in to manage your journeys."
              : "Create an account and start collecting moments."}
          </p>
          {mode === "register" && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              placeholder="you@example.com"
            />
          </label>
          {mode === "register" && (
            <label>
              Phone number
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                placeholder="+91"
              />
            </label>
          )}
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              required
              minLength="8"
              placeholder="At least 8 characters"
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="btn btn-dark full" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}{" "}
            <ArrowRight size={16} />
          </button>
          <div className="switch-auth">
            {mode === "login" ? "New to Wanderly?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
function Booking() {
  const { id } = useParams(),
    { user } = useAuth(),
    nav = useNavigate(),
    [tour, setTour] = useState(null),
    [form, setForm] = useState({
      travelDate: "",
      travelers: 2,
      contactPhone: "",
      specialRequests: "",
      paymentPlan: "advance",
    }),
    [names, setNames] = useState(["", ""]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    request("/packages/" + id)
      .then(setTour)
      .catch((e) => setError(e.message));
  }, [id]);
  if (!user)
    return (
      <main className="page wrap">
        <div className="empty">
          Please <Link to="/login">sign in</Link> to continue with your booking.
        </div>
      </main>
    );
  if (!tour) return <main className="page wrap loading">Loading booking…</main>;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = await request("/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: id,
          ...form,
          travelers: Number(form.travelers),
          paymentPlan: form.paymentPlan,
          travelerDetails: names.map((name) => ({ name })),
        }),
      });
      nav("/dashboard", {
        state: {
          notice: `Booking ${d.booking.bookingCode} created successfully.`,
        },
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page wrap">
      <div className="page-intro compact">
        <div className="eyebrow">ONE STEP CLOSER</div>
        <h1>
          Make it <em>happen.</em>
        </h1>
        <p>Share a few details and our team will take it from here.</p>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <section>
            <h2>01 · Your travel details</h2>
            <label>
              Preferred departure date
              <input
                type="date"
                required
                min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)}
                value={form.travelDate}
                onChange={(e) =>
                  setForm({ ...form, travelDate: e.target.value })
                }
              />
            </label>
            <label>
              Number of travellers
              <select
                value={form.travelers}
                onChange={(e) => {
                  setForm({ ...form, travelers: e.target.value });
                  setNames(
                    Array.from(
                      { length: Number(e.target.value) },
                      (_, i) => names[i] || "",
                    ),
                  );
                }}
              >
                {Array.from(
                  { length: Math.min(10, tour.maxGroupSize || 10) },
                  (_, i) => (
                    <option key={i} value={i + 1}>
                      {i + 1} traveller{i ? "s" : ""}
                    </option>
                  ),
                )}
              </select>
            </label>
          </section>
          <section>
            <h2>02 · Traveller names</h2>
            {names.map((n, i) => (
              <label key={i}>
                Traveller {i + 1} full name
                <input
                  required
                  value={n}
                  onChange={(e) =>
                    setNames(
                      names.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  placeholder="As on your ID"
                />
              </label>
            ))}
          </section>
          <section>
            <h2>03 · Contact & requests</h2>
            <label>
              Mobile number
              <input
                required
                value={form.contactPhone}
                onChange={(e) =>
                  setForm({ ...form, contactPhone: e.target.value })
                }
                placeholder="Your contact number"
              />
            </label>
            <label>
              Special requests
              <textarea
                value={form.specialRequests}
                onChange={(e) =>
                  setForm({ ...form, specialRequests: e.target.value })
                }
                placeholder="Dietary needs, accessibility, celebrations…"
              />
            </label>
          </section>
          <section>
            <h2>04 · Choose your payment plan</h2>
            <label className="check-label">
              <input
                type="radio"
                name="paymentPlan"
                value="advance"
                checked={form.paymentPlan === "advance"}
                onChange={() => setForm({ ...form, paymentPlan: "advance" })}
              />
              25% advance now, remaining 75% before departure
            </label>
            <label className="check-label">
              <input
                type="radio"
                name="paymentPlan"
                value="full"
                checked={form.paymentPlan === "full"}
                onChange={() => setForm({ ...form, paymentPlan: "full" })}
              />
              Full payment (100%)
            </label>
            <p className="muted">
              The 25% advance is due within 24 hours of booking. The remaining
              balance is due before departure. A booking is not marked paid
              until the travel team verifies the payment.
            </p>
          </section>
          {error && <div className="error">{error}</div>}
          <button className="btn btn-dark" disabled={busy}>
            {busy ? "Submitting…" : "Request booking"} <ArrowRight />
          </button>
          <small className="muted">
            This submits a booking request only. Payment instructions and
            verification will be handled separately.
          </small>
        </form>
        <aside className="booking-card">
          <img className="checkout-image" src={tour.image} />
          <h3>{tour.title}</h3>
          <p>
            {tour.duration} · {tour.destination}
          </p>
          <div className="summary-row">
            <span>Price per person</span>
            <b>{money(tour.price)}</b>
          </div>
          <div className="summary-row">
            <span>Travellers</span>
            <b>{form.travelers}</b>
          </div>
          <div className="summary-row total">
            <span>Estimated total</span>
            <b>{money(tour.price * Number(form.travelers))}</b>
          </div>
          <div className="summary-row">
            <span>{form.paymentPlan === "full" ? "Full payment due" : "25% advance due"}</span>
            <b>{money(form.paymentPlan === "full" ? tour.price * Number(form.travelers) : Math.ceil(tour.price * Number(form.travelers) * 0.25))}</b>
          </div>
          {form.paymentPlan === "advance" && (
            <div className="summary-row">
              <span>Remaining before departure</span>
              <b>{money(tour.price * Number(form.travelers) - Math.ceil(tour.price * Number(form.travelers) * 0.25))}</b>
            </div>
          )}
          <p className="muted">
            Payment is not collected on this screen. Your payment record will
            remain pending until verified by the travel team.
          </p>
        </aside>
      </div>
    </main>
  );
}
function Plan() {
  const [step, setStep] = useState(1),
    [form, setForm] = useState({
      name: "",
      email: "",
      phone: "",
      destination: "",
      travelMonth: "",
      adults: 2,
      children: 0,
      hotelCategory: "4 Star",
      transport: "Private car",
      budget: "₹20,000 – ₹40,000",
      interests: [],
      message: "",
    }),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  const upd = (k, v) => setForm({ ...form, [k]: v });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await request("/inquiries", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setDone(true);
    } catch (e) {
      setError(e.message);
    }
  };
  if (done)
    return (
      <main className="page wrap success">
        <div className="success-icon">
          <Check />
        </div>
        <div className="eyebrow">REQUEST RECEIVED</div>
        <h1>
          Let the dreaming <em>begin.</em>
        </h1>
        <p>
          Thanks for sharing your travel plans. A Wanderly travel specialist
          will be in touch soon.
        </p>
        <Link to="/tours" className="btn btn-dark">
          Explore journeys <ArrowRight />
        </Link>
      </main>
    );
  return (
    <main className="page wrap">
      <div className="page-intro compact">
        <div className="eyebrow">A HOLIDAY, YOUR WAY</div>
        <h1>
          Let's make it <em>yours.</em>
        </h1>
        <p>
          Tell us what a perfect escape looks like. We'll take care of the
          details.
        </p>
      </div>
      <form
        className="planner"
        onSubmit={
          step === 3
            ? submit
            : (e) => {
                e.preventDefault();
                setStep(step + 1);
              }
        }
      >
        <div className="stepper">
          <span className={step >= 1 ? "active" : ""}>
            01 <b>THE IDEA</b>
          </span>
          <i></i>
          <span className={step >= 2 ? "active" : ""}>
            02 <b>THE DETAILS</b>
          </span>
          <i></i>
          <span className={step >= 3 ? "active" : ""}>
            03 <b>YOURSELF</b>
          </span>
        </div>
        {step === 1 && (
          <div className="planner-step">
            <h2>Where is your heart taking you?</h2>
            <label>
              Destination or places you'd love to see
              <input
                value={form.destination}
                onChange={(e) => upd("destination", e.target.value)}
                placeholder="e.g. Sikkim, Japan, somewhere by the sea"
                required
              />
            </label>
            <label>
              When are you thinking?
              <input
                type="month"
                value={form.travelMonth}
                onChange={(e) => upd("travelMonth", e.target.value)}
              />
            </label>
            <div className="field-row">
              <label>
                Adults
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={form.adults}
                  onChange={(e) => upd("adults", e.target.value)}
                />
              </label>
              <label>
                Children
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={form.children}
                  onChange={(e) => upd("children", e.target.value)}
                />
              </label>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="planner-step">
            <h2>Let's get the feeling right.</h2>
            <label>
              Preferred stay
              <select
                value={form.hotelCategory}
                onChange={(e) => upd("hotelCategory", e.target.value)}
              >
                {[
                  "3 Star",
                  "4 Star",
                  "5 Star",
                  "Boutique / Homestay",
                  "Flexible",
                ].map((x) => (
                  <option>{x}</option>
                ))}
              </select>
            </label>
            <label>
              How would you like to get around?
              <select
                value={form.transport}
                onChange={(e) => upd("transport", e.target.value)}
              >
                {[
                  "Private car",
                  "Shared transport",
                  "Public transport",
                  "Flights + transfers",
                  "Flexible",
                ].map((x) => (
                  <option>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Approximate budget per person
              <select
                value={form.budget}
                onChange={(e) => upd("budget", e.target.value)}
              >
                {[
                  "Under ₹20,000",
                  "₹20,000 – ₹40,000",
                  "₹40,000 – ₹75,000",
                  "₹75,000 – ₹1,50,000",
                  "₹1,50,000+",
                  "Flexible",
                ].map((x) => (
                  <option>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Anything else on your mind?
              <textarea
                value={form.message}
                onChange={(e) => upd("message", e.target.value)}
                placeholder="Interests, celebrations, must-see places…"
              />
            </label>
          </div>
        )}
        {step === 3 && (
          <div className="planner-step">
            <h2>Who are we planning this for?</h2>
            <label>
              Your name
              <input
                required
                value={form.name}
                onChange={(e) => upd("name", e.target.value)}
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => upd("email", e.target.value)}
              />
            </label>
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={(e) => upd("phone", e.target.value)}
              />
            </label>
          </div>
        )}
        {error && <div className="error">{error}</div>}
        <div className="planner-actions">
          {step > 1 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
          )}
          <button className="btn btn-dark">
            {step === 3 ? "Send my travel request" : "Continue"} <ArrowRight />
          </button>
        </div>
      </form>
    </main>
  );
}
function Dashboard() {
  const { user } = useAuth(),
    [bookings, setBookings] = useState([]),
    [payments, setPayments] = useState([]),
    [paymentForms, setPaymentForms] = useState({}),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busyPayment, setBusyPayment] = useState("");
  const loc = useLocation();
  const loadDashboard = async () => {
    const [b, p] = await Promise.all([request("/bookings/mine"), request("/payments/mine")]);
    setBookings(b);
    setPayments(p);
  };
  useEffect(() => {
    if (loc.state?.notice) setNotice(loc.state.notice);
    loadDashboard().catch((e) => setError(e.message));
  }, []);
  const cancel = async (id) => {
    if (!confirm("Request cancellation for this booking?")) return;
    try { await request(`/bookings/${id}/cancel`, { method: "PATCH" }); await loadDashboard(); }
    catch (e) { setError(e.message); }
  };
  const updatePaymentForm = (id, field, value) => setPaymentForms((current) => ({
    ...current, [id]: { ...(current[id] || { amount: "", method: "upi", transactionReference: "", proofUrl: "" }), [field]: value },
  }));
  const submitPayment = async (e, booking, suggestedAmount) => {
    e.preventDefault();
    const values = paymentForms[booking._id] || {};
    setError(""); setNotice(""); setBusyPayment(booking._id);
    try {
      await request("/payments/manual/" + booking._id, { method: "POST", body: JSON.stringify({
        amount: Number(values.amount || suggestedAmount), method: values.method || "upi",
        transactionReference: values.transactionReference, proofUrl: values.proofUrl || "",
      }) });
      setNotice("Payment submitted. It remains pending until the travel team verifies receipt.");
      setPaymentForms((current) => ({ ...current, [booking._id]: { ...(current[booking._id] || {}), amount: "", transactionReference: "", proofUrl: "" } }));
      await loadDashboard();
    } catch (e) { setError(e.message); }
    finally { setBusyPayment(""); }
  };
  return (
    <main className="page wrap">
      <div className="dashboard-head"><div><div className="eyebrow">YOUR WANDERLY SPACE</div><h1>Hello, <em>{user?.name?.split(" ")[0]}.</em></h1><p>Your next story is waiting to happen.</p></div><Link to="/tours" className="btn btn-dark">Find a journey <ArrowRight /></Link></div>
      {notice && <div className="success-banner"><Check />{notice}</div>}
      {error && <div className="error">{error}</div>}
      <div className="dashboard-tabs"><span className="active">My bookings</span><Link to="/plan">Plan a new trip</Link></div>
      {bookings.length ? <div className="booking-list">{bookings.map((b) => {
        const remaining = Math.max(0, Number(b.balanceAmount ?? (Number(b.totalAmount || 0) - Number(b.paidAmount || 0))));
        const suggested = b.paymentPlan === "full" ? remaining : (Number(b.paidAmount || 0) === 0 ? Number(b.depositAmount || Math.ceil(Number(b.totalAmount || 0) * 0.25)) : remaining);
        const form = paymentForms[b._id] || {};
        const history = payments.filter((p) => p.booking?._id === b._id || p.booking === b._id);
        const hasPendingPayment = history.some((p) => p.status === "submitted");
        return <article className="booking-item" key={b._id}>
          <img src={b.package?.image || demoImages[0]} alt={b.package?.title || "Travel package"} />
          <div className="booking-item-main">
            <span className="eyebrow">{b.bookingCode}</span><h3>{b.package?.title || "Travel package"}</h3>
            <p><CalendarDays size={14} />{new Date(b.travelDate).toLocaleDateString("en-IN")} · {b.travelers} traveller(s)</p>
            <div className="status-row"><span className={"status " + b.bookingStatus}>{b.bookingStatus}</span><span className={"status " + b.paymentStatus}>{b.paymentStatus} payment</span></div>
            <div className="payment-breakdown"><p>Total: <b>{money(b.totalAmount)}</b></p><p>Paid: <b>{money(b.paidAmount)}</b></p><p>Balance: <b>{money(remaining)}</b></p><p>Plan: <b>{b.paymentPlan === "full" ? "Full payment" : "25% advance"}</b></p></div>
            {remaining > 0 && !["cancelled", "completed"].includes(b.bookingStatus) && !hasPendingPayment && <form className="admin-form customer-payment-form" onSubmit={(e) => submitPayment(e, b, suggested)}>
              <h4>{Number(b.paidAmount || 0) > 0 ? "Pay remaining balance" : "Submit payment"}</h4>
              <p className="muted">Suggested amount: {money(suggested)}. Submit a UPI, bank transfer or cash payment for verification.</p>
              <label>Amount (₹)<input type="number" min="1" max={remaining} step="0.01" required value={form.amount ?? String(suggested)} onChange={(e) => updatePaymentForm(b._id, "amount", e.target.value)} /></label>
              <label>Payment method<select value={form.method || "upi"} onChange={(e) => updatePaymentForm(b._id, "method", e.target.value)}><option value="upi">UPI</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option></select></label>
              <label>Transaction reference / receipt number<input required value={form.transactionReference || ""} onChange={(e) => updatePaymentForm(b._id, "transactionReference", e.target.value)} placeholder="UPI UTR or receipt reference" /></label>
              <label>Proof URL (optional)<input type="url" value={form.proofUrl || ""} onChange={(e) => updatePaymentForm(b._id, "proofUrl", e.target.value)} placeholder="Optional link to payment proof" /></label>
              <button className="btn btn-dark" disabled={busyPayment === b._id}>{busyPayment === b._id ? "Submitting…" : "Submit payment for verification"}</button>
            </form>}
            {hasPendingPayment && <p className="muted">A payment is awaiting admin review. You can submit another payment after it has been verified or rejected.</p>}
            {history.length > 0 && <div className="payment-history"><b>Payment submissions</b>{history.map((p) => <p key={p._id}>{money(p.amount)} · {(p.method || "").replace("_", " ")} · <span className={"status " + p.status}>{p.status}</span>{p.transactionReference ? " · Ref: " + p.transactionReference : ""}</p>)}</div>}
          </div>
          <div className="booking-item-price"><b>{money(b.totalAmount)}</b><small>Estimated total</small>{!["cancelled", "completed"].includes(b.bookingStatus) && <button onClick={() => cancel(b._id)}>Request cancellation</button>}</div>
        </article>;
      })}</div> : <div className="empty dashboard-empty"><Compass size={36} /><h3>No journeys booked. Yet.</h3><p>Your next favourite memory could be one click away.</p><Link to="/tours" className="btn btn-dark">Explore tours <ArrowRight /></Link></div>}
    </main>
  );
}
function Admin() {
  const { logout } = useAuth(),
    [tab, setTab] = useState("overview"),
    [stats, setStats] = useState(null),
    [packages, setPackages] = useState([]),
    [bookings, setBookings] = useState([]),
    [payments, setPayments] = useState([]),
    [inquiries, setInquiries] = useState([]),
    [users, setUsers] = useState([]),
    [error, setError] = useState(""),
    [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" }),
    [passwordMessage, setPasswordMessage] = useState(""),
    [passwordError, setPasswordError] = useState(""),
    [passwordSaving, setPasswordSaving] = useState(false),
    [showForm, setShowForm] = useState(false),
    [editingPackageId, setEditingPackageId] = useState(null),
    [form, setForm] = useState({
      title: "",
      destination: "",
      category: "Adventure",
      duration: "4 Nights / 5 Days",
      days: 5,
      price: 19999,
      availableSeats: 20,
      maxGroupSize: 12,
      difficulty: "Easy",
      hotelCategory: "4 Star",
      departureCity: "",
      availableMonths: [],
      withFlights: false,
      groupType: "Private",
      bestSeason: "",
      itinerary: [],
      inclusions: [],
      exclusions: [],
      image:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
      shortDescription: "",
      description: "",
      featured: false,
    });
  const load = async () => {
    try {
      const s = await request("/admin/overview");
      setStats(s);
      const [p, b, i, u, pay] = await Promise.all([
        request("/admin/packages"),
        request("/admin/bookings"),
        request("/admin/inquiries"),
        request("/admin/users"),
        request("/admin/payments"),
      ]);
      setPackages(p);
      setBookings(b);
      setInquiries(i);
      setUsers(u);
      setPayments(pay);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const resetPackageForm = () => {
    setEditingPackageId(null);
    setForm({
      title: "",
      destination: "",
      category: "Adventure",
      duration: "4 Nights / 5 Days",
      days: 5,
      price: 19999,
      availableSeats: 20,
      maxGroupSize: 12,
      difficulty: "Easy",
      hotelCategory: "4 Star",
      departureCity: "",
      availableMonths: [],
      withFlights: false,
      groupType: "Private",
      bestSeason: "",
      itinerary: [],
      inclusions: [],
      exclusions: [],
      image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
      shortDescription: "",
      description: "",
      featured: false,
    });
  };
  const editPackage = (pkg) => {
    setEditingPackageId(pkg._id);
    setForm({
      title: pkg.title || "",
      destination: pkg.destination || "",
      category: pkg.category || "Adventure",
      duration: pkg.duration || "",
      days: pkg.days || 5,
      price: pkg.price ?? 0,
      availableSeats: pkg.availableSeats ?? 20,
      maxGroupSize: pkg.maxGroupSize ?? 12,
      difficulty: pkg.difficulty || "Easy",
      hotelCategory: pkg.hotelCategory || "4 Star",
      departureCity: pkg.departureCity || "",
      availableMonths: pkg.availableMonths || [],
      withFlights: Boolean(pkg.withFlights),
      groupType: pkg.groupType || "Private",
      bestSeason: pkg.bestSeason || "",
      itinerary: (pkg.itinerary || []).map((day) => ({ ...day, meals: day.meals || [] })),
      inclusions: pkg.inclusions || [],
      exclusions: pkg.exclusions || [],
      image: pkg.image || "",
      shortDescription: pkg.shortDescription || "",
      description: pkg.description || "",
      featured: Boolean(pkg.featured),
    });
    setShowForm(true);
    setError("");
  };
  const savePackage = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form, price: Number(form.price), days: Number(form.days), availableSeats: Number(form.availableSeats), maxGroupSize: Number(form.maxGroupSize) };
      if (editingPackageId) {
        await request("/admin/packages/" + editingPackageId, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await request("/admin/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setShowForm(false);
      resetPackageForm();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  const patch = async (path, data) => {
    try {
      await request(path, { method: "PATCH", body: JSON.stringify(data) });
      load();
    } catch (e) {
      setError(e.message);
    }
  };
  const reviewPayment = async (id, decision) => {
    const adminNote = window.prompt(decision === "verify" ? "Optional verification note:" : "Reason for rejecting this payment (recommended):", "");
    if (adminNote === null) return;
    try {
      await request("/admin/payments/" + id, { method: "PATCH", body: JSON.stringify({ decision, adminNote }) });
      await load();
    } catch (e) { setError(e.message); }
  };
  const updateItinerary = (index, field, value) => setForm((current) => ({ ...current, itinerary: current.itinerary.map((day, i) => i === index ? { ...day, [field]: value } : day) }));
  const addItineraryDay = () => setForm((current) => ({ ...current, itinerary: [...current.itinerary, { day: current.itinerary.length + 1, title: "", description: "", meals: [] }] }));
  const removeItineraryDay = (index) => setForm((current) => ({ ...current, itinerary: current.itinerary.filter((_, i) => i !== index).map((day, i) => ({ ...day, day: i + 1 })) }));
  const updatePackageList = (field, index, value) => setForm((current) => ({ ...current, [field]: current[field].map((item, i) => i === index ? value : item) }));
  const addPackageListItem = (field) => setForm((current) => ({ ...current, [field]: [...current[field], ""] }));
  const removePackageListItem = (field, index) => setForm((current) => ({ ...current, [field]: current[field].filter((_, i) => i !== index) }));
  const changeAdminPassword = async (e) => {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    if (passwordForm.newPassword.length < 12) {
      setPasswordError("New password must be at least 12 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    setPasswordSaving(true);
    try {
      const result = await request("/admin/change-password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      setPasswordMessage(result.message || "Password updated successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (e) {
      setPasswordError(e.message);
    } finally {
      setPasswordSaving(false);
    }
  };
  const togglePackageStatus = async (pkg) => {
    const action = pkg.active ? "unpublish" : "publish";
    const message = pkg.active
      ? "Unpublish this package? Customers will no longer see it, but its data and booking history will be kept."
      : "Publish this package again? It will become visible to customers.";
    if (!confirm(message)) return;
    try {
      await request("/admin/packages/" + pkg._id, {
        method: "PUT",
        body: JSON.stringify({ active: !pkg.active }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand brand-light">
          <span className="brand-mark">w.</span>
          <span>
            WANDERLY<small>ADMIN CONSOLE</small>
          </span>
        </Link>
        <div className="admin-nav">
          {[
            ["overview", "Overview", LayoutDashboard],
            ["packages", "Packages", PackageIcon],
            ["bookings", "Bookings", ClipboardList],
            ["payments", "Payments", Wallet],
            ["inquiries", "Inquiries", Mail],
            ["users", "Customers", Users],
            ["security", "Security", ShieldCheck],
          ].map(([k, l, I]) => (
            <button
              key={k}
              className={tab === k ? "active" : ""}
              onClick={() => setTab(k)}
            >
              <I size={17} />
              {l}
            </button>
          ))}
        </div>
        <button className="admin-logout" onClick={logout}>
          <LogOut size={17} />
          Sign out
        </button>
      </aside>
      <main className="admin-main">
        <div className="admin-top">
          <div>
            <div className="eyebrow">WANDERLY / CONTROL ROOM</div>
            <h1>{tab[0].toUpperCase() + tab.slice(1)}</h1>
          </div>
          <Link to="/" className="text-link">
            View website <ArrowUpRight />
          </Link>
        </div>
        {error && <div className="error">{error}</div>}
        {tab === "overview" && (
          <>
            <div className="stat-grid">
              {[
                ["Total customers", stats?.users, Users],
                ["Tour packages", stats?.packages, PackageIcon],
                ["Bookings", stats?.bookings, ClipboardList],
                ["Trip inquiries", stats?.inquiries, Mail],
              ].map(([l, v, I]) => (
                <div className="stat-card">
                  <I />
                  <small>{l}</small>
                  <b>{v ?? "—"}</b>
                </div>
              ))}
            </div>
            <div className="admin-panel">
              <h2>Recent bookings</h2>
              <AdminBookings rows={bookings.slice(0, 5)} patch={patch} />
            </div>
          </>
        )}
        {tab === "packages" && (
          <div className="admin-panel">
            <div className="panel-head">
              <h2>Manage tour packages</h2>
              <button
                className="btn btn-dark"
                onClick={() => {
                  if (showForm) { setShowForm(false); resetPackageForm(); }
                  else { resetPackageForm(); setShowForm(true); }
                }}
              >
                <Plus /> Add package
              </button>
            </div>
            {showForm && (
              <form className="admin-form" onSubmit={savePackage}>
                <h3>{editingPackageId ? "Edit tour package" : "Add a new tour package"}</h3>
                {[
                  "title",
                  "destination",
                  "duration",
                  "price",
                  "availableSeats",
                  "maxGroupSize",
                  "bestSeason",
                  "image",
                  "shortDescription",
                  "description",
                ].map((k) => (
                  <label>
                    {k.replace(/[A-Z]/g, " $&")}
                    <input
                      required={k !== "bestSeason"}
                      type={["price", "availableSeats", "maxGroupSize"].includes(k) ? "number" : "text"}
                      min={k === "availableSeats" ? 0 : k === "maxGroupSize" ? 1 : undefined}
                      step={["availableSeats", "maxGroupSize"].includes(k) ? 1 : undefined}
                      value={form[k]}
                      onChange={(e) =>
                        setForm({ ...form, [k]: e.target.value })
                      }
                    />
                  </label>
                ))}
                <section className="admin-form-section">
                  <div className="panel-head"><h3>Itinerary</h3><button type="button" className="btn btn-dark" onClick={addItineraryDay}><Plus size={15} /> Add day</button></div>
                  {form.itinerary.map((day, index) => (
                    <div className="admin-panel" key={index}>
                      <div className="panel-head"><b>Day {index + 1}</b><button type="button" className="icon-button" aria-label={"Remove day " + (index + 1)} onClick={() => removeItineraryDay(index)}><Trash2 size={16} /></button></div>
                      <label>Day title<input value={day.title || ""} onChange={(e) => updateItinerary(index, "title", e.target.value)} placeholder="e.g. Arrival and local sightseeing" /></label>
                      <label>Description<textarea rows={3} value={day.description || ""} onChange={(e) => updateItinerary(index, "description", e.target.value)} placeholder="Describe the day's activities" /></label>
                      <label>Meals (comma separated)<input value={(day.meals || []).join(", ")} onChange={(e) => updateItinerary(index, "meals", e.target.value.split(",").map((meal) => meal.trim()).filter(Boolean))} placeholder="Breakfast, Lunch, Dinner" /></label>
                    </div>
                  ))}
                  {!form.itinerary.length && <p>No itinerary days added yet.</p>}
                </section>
                <section className="admin-form-section">
                  <h3>What's Included</h3>
                  {form.inclusions.map((item, index) => <div className="row" key={index}><input aria-label={"Included item " + (index + 1)} value={item} onChange={(e) => updatePackageList("inclusions", index, e.target.value)} placeholder="e.g. Hotel accommodation" /><button type="button" className="icon-button" aria-label="Remove included item" onClick={() => removePackageListItem("inclusions", index)}><Trash2 size={16} /></button></div>)}
                  <button type="button" className="btn btn-dark" onClick={() => addPackageListItem("inclusions")}><Plus size={15} /> Add included item</button>
                </section>
                <section className="admin-form-section">
                  <h3>What's Not Included</h3>
                  {form.exclusions.map((item, index) => <div className="row" key={index}><input aria-label={"Not included item " + (index + 1)} value={item} onChange={(e) => updatePackageList("exclusions", index, e.target.value)} placeholder="e.g. Personal expenses" /><button type="button" className="icon-button" aria-label="Remove not included item" onClick={() => removePackageListItem("exclusions", index)}><Trash2 size={16} /></button></div>)}
                  <button type="button" className="btn btn-dark" onClick={() => addPackageListItem("exclusions")}><Plus size={15} /> Add not included item</button>
                </section>
                <label>Departure city
                  <input value={form.departureCity} onChange={(e) => setForm({ ...form, departureCity: e.target.value })} placeholder="e.g. Delhi" />
                </label>
                <label>Available travel months
                  <input value={(form.availableMonths || []).join(", ")} onChange={(e) => setForm({ ...form, availableMonths: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} placeholder="e.g. 2027-01, 2027-02" />
                </label>
                <label className="check-label">
                  <input type="checkbox" checked={Boolean(form.withFlights)} onChange={(e) => setForm({ ...form, withFlights: e.target.checked })} /> Includes flights
                </label>
                <label>Group type
                  <select value={form.groupType} onChange={(e) => setForm({ ...form, groupType: e.target.value })}>
                    {["Private", "Group"].map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <label>
                  Difficulty
                  <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                    {["Easy", "Moderate", "Challenging"].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>
                  Stay Category
                  <select value={form.hotelCategory} onChange={(e) => setForm({ ...form, hotelCategory: e.target.value })}>
                    {["3 Star", "4 Star", "5 Star", "Luxury"].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {[
                      "Adventure",
                      "Culture",
                      "Relaxation",
                      "Pilgrimage",
                      "Luxury",
                      "Family",
                      "Honeymoon",
                    ].map((x) => (
                      <option>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                  />{" "}
                  Featured on homepage
                </label>
                <div className="row-actions">
                  <button className="btn btn-dark" type="submit">{editingPackageId ? "Save changes" : "Save package"}</button>
                  <button className="btn btn-outline" type="button" onClick={() => { setShowForm(false); resetPackageForm(); }}>Cancel</button>
                </div>
              </form>
            )}
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Destination</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((p) => (
                    <tr>
                      <td>{p.title}</td>
                      <td>{p.destination}</td>
                      <td>{money(p.price)}</td>
                      <td>{p.active ? "Published" : "Hidden"}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" className="icon-button" title="Edit package" aria-label={`Edit ${p.title}`} onClick={() => editPackage(p)}>
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            title={p.active ? "Unpublish package" : "Publish package"}
                            aria-label={`${p.active ? "Unpublish" : "Publish"} ${p.title}`}
                            onClick={() => togglePackageStatus(p)}
                          >
                            {p.active ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {tab === "bookings" && (
          <div className="admin-panel">
            <h2>All bookings</h2>
            <AdminBookings rows={bookings} patch={patch} />
          </div>
        )}
        {tab === "payments" && (
          <div className="admin-panel">
            <h2>Payment submissions</h2>
            <p>Verify that the money has actually reached the agency account or that cash was received before approving a payment.</p>
            {payments.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Customer / Booking</th><th>Amount</th><th>Method & reference</th><th>Proof</th><th>Status</th><th>Review</th></tr></thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p._id}>
                        <td>{p.user?.name || "Customer"}<small>{p.user?.email || ""}</small><small>{p.booking?.bookingCode || "Booking"} </small></td>
                        <td>{money(p.amount)}</td>
                        <td>{(p.method || "").replace("_", " ")}<small>{p.transactionReference || "No reference"}</small></td>
                        <td>{p.proofUrl ? <a href={p.proofUrl} target="_blank" rel="noreferrer">Open proof</a> : "—"}</td>
                        <td><span className={"status " + p.status}>{p.status}</span>{p.adminNote && <small>{p.adminNote}</small>}</td>
                        <td>{p.status === "submitted" ? <div className="row-actions"><button className="btn btn-dark" type="button" onClick={() => reviewPayment(p._id, "verify")}>Verify</button><button className="btn btn-outline" type="button" onClick={() => reviewPayment(p._id, "reject")}>Reject</button></div> : "Reviewed"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty"><Wallet size={32}/><h3>No payment submissions yet</h3><p>Customer payment submissions will appear here for review.</p></div>}
          </div>
        )}
        {tab === "inquiries" && (
          <div className="admin-panel">
            <h2>Trip inquiries</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Guest</th>
                    <th>Destination</th>
                    <th>Travel month</th>
                    <th>Budget</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((i) => (
                    <tr>
                      <td>
                        {i.name}
                        <small>{i.email}</small>
                      </td>
                      <td>{i.destination}</td>
                      <td>{i.travelMonth || "Flexible"}</td>
                      <td>{i.budget || "—"}</td>
                      <td>
                        <select
                          value={i.status}
                          onChange={(e) =>
                            patch("/admin/inquiries/" + i._id, {
                              status: e.target.value,
                            })
                          }
                        >
                          {[
                            "new",
                            "contacted",
                            "quoted",
                            "converted",
                            "lost",
                          ].map((x) => (
                            <option>{x}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {tab === "security" && (
          <div className="admin-panel">
            <h2>Admin security</h2>
            <p>Change your administrator account password. Use at least 12 characters.</p>
            {passwordMessage && <div className="success">{passwordMessage}</div>}
            {passwordError && <div className="error">{passwordError}</div>}
            <form className="admin-form" onSubmit={changeAdminPassword}>
              <label>
                Current password
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
              </label>
              <label>
                Confirm new password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                />
              </label>
              <button className="btn btn-dark" type="submit" disabled={passwordSaving}>
                {passwordSaving ? "Updating..." : "Update password"}
              </button>
            </form>
          </div>
        )}
        {tab === "users" && (
          <div className="admin-panel">
            <h2>Registered accounts</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || "—"}</td>
                      <td>{u.role}</td>
                      <td>
                        {new Date(u.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
function AdminBookings({ rows, patch }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Customer</th>
            <th>Journey</th>
            <th>Total</th>
            <th>Booking status</th>
            <th>Payment</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b._id}>
              <td>{b.bookingCode}</td>
              <td>
                {b.user?.name || "—"}
                <small>{b.user?.email}</small>
              </td>
              <td>{b.package?.title || "—"}</td>
              <td>{money(b.totalAmount)}</td>
              <td>
                <select
                  value={b.bookingStatus}
                  onChange={(e) =>
                    patch("/admin/bookings/" + b._id, {
                      bookingStatus: e.target.value,
                    })
                  }
                >
                  {["pending", "confirmed", "cancelled", "completed"].map(
                    (x) => (
                      <option>{x}</option>
                    ),
                  )}
                </select>
              </td>
              <td><span className={"status " + b.paymentStatus}>{b.paymentStatus}</span><small>Paid: {money(b.paidAmount)} · Balance: {money(b.balanceAmount)}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Policy() {
  return (
    <main className="page wrap policy">
      <div className="eyebrow">THE IMPORTANT DETAILS</div>
      <h1>
        Clear plans. <em>Good journeys.</em>
      </h1>
      <h2>Booking & payment</h2>
      <p>
        Submitting a booking creates a request, not a confirmed reservation. Our
        travel team will verify availability and share payment instructions. A
        25% deposit is used as an illustrative planning amount; actual payment
        terms must be confirmed in your quote.
      </p>
      <h2>Cancellation & refunds</h2>
      <p>
        Cancellation requests are recorded in your account. Refund eligibility
        and charges depend on supplier rules, travel dates and the final booking
        confirmation. Contact our team before making non-refundable
        arrangements.
      </p>
      <h2>Privacy</h2>
      <p>
        We use the information submitted to manage inquiries and bookings. Do
        not submit passport or payment-card details through this starter
        website. A production launch requires a reviewed privacy notice and
        secure document-handling process.
      </p>
      <h2>Travel documents</h2>
      <p>
        Visa, permit, health and entry requirements can change. Travelers are
        responsible for checking current requirements before departure.
      </p>
    </main>
  );
}
function NotFound() {
  return (
    <main className="page wrap empty">
      <h1>That path wandered off.</h1>
      <Link to="/" className="btn btn-dark">
        Back home
      </Link>
    </main>
  );
}
function App() {
  const { user, loading } = useAuth();
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/tours/:id" element={<TourDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/book/:id" element={<Booking />} />
        <Route
          path="/dashboard"
          element={
            loading ? (
              <div className="loading page">Loading…</div>
            ) : user ? (
              <Dashboard />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/admin"
          element={
            loading ? (
              <div className="loading page">Loading…</div>
            ) : user?.role === "admin" ? (
              <Admin />
            ) : (
              <Login />
            )
          }
        />
        <Route path="/policy" element={<Policy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!location.pathname.startsWith("/admin") && <Footer />}
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
