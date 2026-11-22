import { useEffect, useMemo, useState } from 'react'
import heroImage from './assets/vietnamese-feast.png'

type Page = 'discover' | 'detail' | 'dashboard' | 'ml'
type Sentiment = 'Tích cực' | 'Trung lập' | 'Tiêu cực'

const images = {
  hero: heroImage,
  pho: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=900&q=85',
  banhxeo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
  bunbo: 'https://images.unsplash.com/photo-1576577445504-6af96477db52?auto=format&fit=crop&w=900&q=85',
  comtam: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',
}

const places = [
  { id: 1, name: 'Hủ Tiếu Bờ Kè', location: 'Ninh Kiều, Cần Thơ', rating: 4.8, reviews: 1248, positive: 92, price: '35.000đ – 75.000đ', hours: '06:00 – 22:00', sentiment: 'Tích cực' as Sentiment, image: images.pho, x: 45, y: 79 },
  { id: 2, name: 'Bánh Xèo Cô Út', location: 'Cái Răng, Cần Thơ', rating: 4.7, reviews: 876, positive: 89, price: '30.000đ – 90.000đ', hours: '10:00 – 21:30', sentiment: 'Tích cực' as Sentiment, image: images.banhxeo, x: 53, y: 84 },
  { id: 3, name: 'Bún Bò Mệ Kéo', location: 'Phú Hội, Huế', rating: 4.6, reviews: 2031, positive: 87, price: '35.000đ – 60.000đ', hours: '06:30 – 20:30', sentiment: 'Tích cực' as Sentiment, image: images.bunbo, x: 61, y: 43 },
  { id: 4, name: 'Cơm Tấm Sài Gòn Ơi', location: 'Quận 3, TP.HCM', rating: 4.3, reviews: 1560, positive: 74, price: '40.000đ – 85.000đ', hours: '07:00 – 22:00', sentiment: 'Trung lập' as Sentiment, image: images.comtam, x: 59, y: 72 },
  { id: 5, name: 'Phở Phố Cổ', location: 'Hoàn Kiếm, Hà Nội', rating: 4.1, reviews: 986, positive: 68, price: '45.000đ – 80.000đ', hours: '06:00 – 21:00', sentiment: 'Trung lập' as Sentiment, image: images.pho, x: 48, y: 17 },
  { id: 6, name: 'Mì Quảng Ven Sông', location: 'Hải Châu, Đà Nẵng', rating: 3.8, reviews: 624, positive: 55, price: '30.000đ – 65.000đ', hours: '07:00 – 20:30', sentiment: 'Tiêu cực' as Sentiment, image: images.bunbo, x: 66, y: 49 },
]

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    star: <path d="m12 2.5 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.1l6.2-.9Z"/>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
    flask: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
    reset: <><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></>,
    chevron: <path d="m8 10 4 4 4-4"/>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    store: <><path d="M3 9h18l-2-6H5Z"/><path d="M5 9v12h14V9M9 21v-6h6v6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  }
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Logo({ onClick }: { onClick: () => void }) {
  return <button className="logo" onClick={onClick} aria-label="Về trang khám phá">
    <span className="logo-mark"><span className="sun"/><span className="wave">≈</span></span>
    <span><b>Bản đồ ẩm thực</b><small>Khám phá ẩm thực Việt</small></span>
  </button>
}

function Header({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return <header className="header">
    <div className="nav-shell">
      <Logo onClick={() => setPage('discover')} />
      <nav className={mobileOpen ? 'nav open' : 'nav'}>
        <button className={page === 'discover' || page === 'detail' ? 'active' : ''} onClick={() => { setPage('discover'); setMobileOpen(false) }}><Icon name="map" size={18}/>Khám phá</button>
        <button className={page === 'dashboard' ? 'active' : ''} onClick={() => { setPage('dashboard'); setMobileOpen(false) }}><Icon name="chart" size={18}/>Dashboard</button>
        <button className={page === 'ml' ? 'active' : ''} onClick={() => { setPage('ml'); setMobileOpen(false) }}><Icon name="flask" size={18}/>Thực nghiệm ML</button>
      </nav>
      <div className="header-actions">
        <label className="quick-search"><Icon name="search" size={18}/><input placeholder="Tìm nhanh quán ăn..."/></label>
        <button className="avatar" aria-label="Tài khoản">AN</button>
        <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Mở menu"><Icon name="menu"/></button>
      </div>
    </div>
  </header>
}

function Badge({ sentiment }: { sentiment: Sentiment }) {
  return <span className={`badge ${sentiment === 'Tích cực' ? 'positive' : sentiment === 'Trung lập' ? 'neutral' : 'negative'}`}><span/>{sentiment}</span>
}

function Filters({ sentiment, setSentiment }: { sentiment: string; setSentiment: (s: string) => void }) {
  return <section className="filters card">
    <div className="field search-field"><label>Tìm kiếm</label><div><Icon name="search" size={19}/><input placeholder="Tên quán hoặc món ăn..."/></div></div>
    <div className="field"><label>Tỉnh / Thành phố</label><button>Cần Thơ <Icon name="chevron" size={17}/></button></div>
    <div className="field"><label>Khu vực</label><button>Tất cả khu vực <Icon name="chevron" size={17}/></button></div>
    <div className="field"><label>Điểm đánh giá</label><button>Từ 4.0 sao <Icon name="chevron" size={17}/></button></div>
    <button className="reset"><Icon name="reset" size={18}/>Đặt lại</button>
    <div className="sentiment-filter">
      <span>Mức độ yêu thích</span>
      {['Tất cả', 'Tích cực', 'Trung lập', 'Tiêu cực'].map(item => <button key={item} className={sentiment === item ? `selected ${item}` : ''} onClick={() => setSentiment(item)}>{item !== 'Tất cả' && <i/>}{item}</button>)}
    </div>
  </section>
}

function MapView({ selected, setSelected }: { selected: number; setSelected: (n: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null)
  return <div className="map-card card">
    <div className="map-toolbar"><span><b>18 địa điểm</b> trong khu vực này</span><button><Icon name="pin" size={16}/>Tìm quanh đây</button></div>
    <div className="map-canvas">
      <svg className="river-lines" viewBox="0 0 800 540" preserveAspectRatio="none">
        <path d="M-20 410C140 310 200 500 360 390S610 260 830 350"/>
        <path d="M-20 435C150 335 210 525 370 415S620 285 830 375"/>
      </svg>
      <div className="map-label label-hanoi">Hà Nội</div><div className="map-label label-hue">Huế</div><div className="map-label label-danang">Đà Nẵng</div><div className="map-label label-hcm">TP. Hồ Chí Minh</div><div className="map-label label-cantho">Cần Thơ</div>
      <div className="road r1"/><div className="road r2"/><div className="road r3"/>
      {places.map(p => <div key={p.id} className={`marker-spot ${p.x > 58 ? 'align-right' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onMouseEnter={() => setHovered(p.id)} onMouseLeave={() => setHovered(null)}>
        <button onClick={() => setSelected(p.id)} onFocus={() => setHovered(p.id)} onBlur={() => setHovered(null)} className={`map-marker ${p.sentiment === 'Tích cực' ? 'pos' : p.sentiment === 'Trung lập' ? 'neu' : 'neg'} ${selected === p.id ? 'active' : ''}`} aria-label={`${p.name}, ${p.rating} sao`}>
          <Icon name="pin" size={selected === p.id ? 24 : 19}/><span>{p.rating}</span>
        </button>
        <div className={`marker-popover ${hovered === p.id ? 'visible' : ''}`} role="tooltip">
          <div className="popover-top"><img src={p.image} alt=""/><div><strong>{p.name}</strong><small>{p.location}</small></div></div>
          <div className="popover-rating"><b>{p.rating}</b><span>★★★★★</span><small>{p.reviews.toLocaleString('vi-VN')} đánh giá</small></div>
          <div className="popover-meta"><span><small>Khoảng giá</small><b>{p.price}</b></span><span><small>Giờ mở cửa</small><b><i/> {p.hours}</b></span></div>
        </div>
      </div>)}
      <div className="map-zoom"><button>+</button><button>−</button></div>
      <div className="legend"><span><i className="green"/>Tích cực</span><span><i className="yellow"/>Trung lập</span><span><i className="red"/>Tiêu cực</span></div>
    </div>
  </div>
}

function PlacePanel({ place, onDetail, onWriteReview }: { place: typeof places[number]; onDetail: () => void; onWriteReview: () => void }) {
  return <aside className="place-panel card">
    <div className="panel-image"><img src={place.image} alt={place.name}/><Badge sentiment={place.sentiment}/><button className="heart" aria-label="Lưu địa điểm">♡</button></div>
    <div className="panel-content">
      <p className="eyebrow">Địa điểm nổi bật</p><h2>{place.name}</h2>
      <p className="address"><Icon name="pin" size={17}/>{place.location}</p>
      <div className="rating-row"><strong>{place.rating}</strong><div><span className="stars">★★★★★</span><small>{place.reviews.toLocaleString('vi-VN')} đánh giá</small></div></div>
      <div className="positive-meter"><div><span>Phản hồi tích cực</span><b>{place.positive}%</b></div><div className="meter"><i style={{ width: `${place.positive}%` }}/></div></div>
      <div className="mini-reviews">
        <h3>Khách ghé quán nói gì?</h3>
        <blockquote>“Nước dùng đậm đà, rau tươi và không gian ven sông rất dễ chịu.”<footer>— Minh Anh</footer></blockquote>
        <blockquote>“Phục vụ nhanh, phần ăn đầy đặn. Sẽ quay lại cùng gia đình.”<footer>— Thanh Tùng</footer></blockquote>
      </div>
      <button className="primary wide" onClick={onDetail}>Xem chi tiết <Icon name="arrow" size={18}/></button>
      <button className="text-button" onClick={onWriteReview}>Viết đánh giá <Icon name="arrow" size={14}/></button>
    </div>
  </aside>
}

function PlaceCard({ place, onDetail }: { place: typeof places[number]; onDetail: () => void }) {
  return <article className="place-card card">
    <div className="place-image"><img src={place.image} alt=""/><Badge sentiment={place.sentiment}/></div>
    <div className="place-body"><h3>{place.name}</h3><p><Icon name="pin" size={15}/>{place.location}</p>
      <div className="place-stats"><span><b><Icon name="star" size={15}/>{place.rating}</b><small>{place.reviews.toLocaleString('vi-VN')} đánh giá</small></span><span><b className="green-text">{place.positive}%</b><small>Tích cực</small></span></div>
      <button onClick={onDetail}>Xem chi tiết <Icon name="arrow" size={17}/></button>
    </div>
  </article>
}

function DiscoverPage({ onDetail, onWriteReview }: { onDetail: () => void; onWriteReview: () => void }) {
  const [selected, setSelected] = useState(1)
  const [sentiment, setSentiment] = useState('Tất cả')
  const [sort, setSort] = useState('Điểm cao nhất')
  const place = places.find(p => p.id === selected) || places[0]
  const visible = useMemo(() => places.filter(p => sentiment === 'Tất cả' || p.sentiment === sentiment).slice(0, 4), [sentiment])
  return <main>
    <section className="hero">
      <div className="hero-copy"><span className="hero-kicker"><i/>Ẩm thực Việt, qua góc nhìn cộng đồng</span><h1>Khám phá <em>hương vị</em><br/>Việt Nam</h1><p>Tìm những quán ăn được yêu thích qua hàng nghìn đánh giá thực tế.</p><div className="hero-proof"><span><b>2.480+</b><small>Quán ăn</small></span><span><b>34K+</b><small>Đánh giá</small></span><span><b>42</b><small>Tỉnh thành</small></span></div></div>
      <div className="hero-visual"><img src={images.hero} alt="Mâm món Việt bên sông"/><span className="food-tag tag-one">Bánh xèo giòn rụm</span><span className="food-tag tag-two">Hương vị quê nhà</span></div>
    </section>
    <div className="page-shell">
      <Filters sentiment={sentiment} setSentiment={setSentiment}/>
      <section className="section-heading"><div><span className="section-kicker">BẢN ĐỒ ẨM THỰC</span><h2>Ăn gì ở Cần Thơ?</h2><p>Chọn một điểm trên bản đồ để xem thông tin và cảm nhận từ thực khách.</p></div><div className="live-pill"><i/>Dữ liệu mô phỏng</div></section>
      <section className="map-layout"><MapView selected={selected} setSelected={setSelected}/><PlacePanel place={place} onDetail={onDetail} onWriteReview={onWriteReview}/></section>
      <section className="favorite-section">
        <div className="section-heading compact"><div><span className="section-kicker">GỢI Ý DÀNH CHO BẠN</span><h2>Những quán ăn được yêu thích</h2></div><label className="sort">Sắp xếp: <select value={sort} onChange={e => setSort(e.target.value)}><option>Điểm cao nhất</option><option>Tỷ lệ tích cực</option><option>Nhiều đánh giá nhất</option></select></label></div>
        {visible.length ? <div className="place-grid">{visible.map(p => <PlaceCard key={p.id} place={p} onDetail={onDetail}/>)}</div> : <div className="empty card"><Icon name="search" size={32}/><h3>Chưa tìm thấy địa điểm phù hợp</h3><p>Hãy thử thay đổi khu vực hoặc bộ lọc của bạn.</p></div>}
      </section>
    </div>
  </main>
}

function DetailPage({ back, focusReview }: { back: () => void; focusReview: boolean }) {
  const [stars, setStars] = useState(5)
  const [showMore, setShowMore] = useState(false)
  const [reviewFilter, setReviewFilter] = useState(0)
  const [showMoreReviews, setShowMoreReviews] = useState(false)
  useEffect(() => {
    if (focusReview) document.getElementById('write-review')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [focusReview])
  const reviews = [
    { initials:'MA', name:'Minh Anh', stars:5, date:'12/06/2024', content:'Món ăn đậm vị miền Tây, nước dùng ngọt thanh và phục vụ rất nhanh.', sentiment:'Tích cực' as Sentiment },
    { initials:'TT', name:'Thanh Tùng', stars:4, date:'10/06/2024', content:'Không gian ven sông dễ chịu, cuối tuần hơi đông một chút.', sentiment:'Trung lập' as Sentiment },
    { initials:'NL', name:'Ngọc Lan', stars:5, date:'08/06/2024', content:'Phần ăn đầy đặn, rau tươi. Mình sẽ giới thiệu cho bạn bè.', sentiment:'Tích cực' as Sentiment },
    { initials:'HP', name:'Hoàng Phúc', stars:3, date:'05/06/2024', content:'Nước dùng ổn, quán sạch nhưng thời gian chờ món hơi lâu.', sentiment:'Trung lập' as Sentiment },
    { initials:'PT', name:'Phương Thảo', stars:5, date:'02/06/2024', content:'Topping nhiều, giá hợp lý và nhân viên rất nhiệt tình.', sentiment:'Tích cực' as Sentiment },
    { initials:'QM', name:'Quốc Minh', stars:2, date:'29/05/2024', content:'Quán khá đông nên món lên chậm, khẩu vị hơi ngọt với mình.', sentiment:'Tiêu cực' as Sentiment },
    { initials:'HN', name:'Hà Ngân', stars:4, date:'27/05/2024', content:'Vị trí dễ tìm, chỗ ngồi thoáng và món ăn vừa miệng.', sentiment:'Tích cực' as Sentiment },
    { initials:'DT', name:'Đức Thịnh', stars:1, date:'24/05/2024', content:'Trải nghiệm chưa được như mong đợi vào giờ cao điểm.', sentiment:'Tiêu cực' as Sentiment },
  ]
  const filteredReviews = reviewFilter ? reviews.filter(review => review.stars === reviewFilter) : reviews
  const visibleReviews = filteredReviews.slice(0, showMoreReviews ? filteredReviews.length : 5)
  return <main className="page-shell inner-page">
    <button className="detail-back" onClick={back} aria-label="Trở về trang khám phá"><span>←</span><span><small>Trở về</small>Trang khám phá</span></button>
    <section className="detail-hero card"><img src={images.hero} alt="Hủ Tiếu Bờ Kè"/><div className="detail-overlay"><Badge sentiment="Tích cực"/><h1>Hủ Tiếu Bờ Kè</h1><p><Icon name="pin" size={18}/>Ninh Kiều, Cần Thơ</p><div><strong>4.8</strong><span className="stars">★★★★★</span><small>1.248 đánh giá</small></div></div></section>
    <div className="detail-grid">
      <div className="detail-main">
        <section className={`card info-card ${showMore ? 'expanded' : ''}`}>
          <div className="card-title"><h2 className="detail-section-title">Thông tin quán</h2><Badge sentiment="Tích cực"/></div>
          <p>Quán hủ tiếu ven sông với không gian thoáng đãng, phục vụ các món nước đặc trưng miền Tây. Nước dùng ninh trong ngày, ăn kèm rau sống và các loại topping quen thuộc.</p>
          <div className="info-list"><span><b>Giờ mở cửa</b><i className="open-dot"/>Đang mở · 06:00 – 22:00</span><span><b>Khoảng giá</b>35.000đ – 75.000đ</span><span><b>Phù hợp</b>Gia đình, nhóm bạn</span></div>
          <div className="embedded-menu">
            <div className="menu-heading"><h3 className="detail-section-title">Thực đơn</h3>{showMore && <small>Giá có thể thay đổi tại quán</small>}</div>
            {!showMore && <button className="show-more menu-collapsed" onClick={() => setShowMore(true)}>Xem thêm thực đơn <span>↓</span></button>}
            {showMore && <div className="menu-expanded">
              {[['Hủ tiếu đặc biệt','Tôm, thịt, trứng cút, xương ống','65.000đ'],['Hủ tiếu sườn non','Sườn non, thịt bằm, hành phi','55.000đ'],['Hủ tiếu khô','Sốt trộn đặc trưng, nước súp riêng','50.000đ'],['Nước sâm nhà nấu','La hán quả và mía lau','20.000đ'],['Bánh quẩy','Giòn nóng, dùng kèm món nước','12.000đ'],['Topping xương ống','Phần thêm cho món hủ tiếu','25.000đ'],['Trà tắc mật ong','Pha mới theo ly','25.000đ']].map(x => <div className="menu-row" key={x[0]}><span><b>{x[0]}</b><small>{x[1]}</small></span><strong>{x[2]}</strong></div>)}
              <div className="shop-description"><h4>Mô tả thêm</h4><p>Quán có khu vực ngồi trong nhà và ven sông, nhận phục vụ nhóm đông. Món có thể điều chỉnh độ cay; vui lòng báo trước với nhân viên khi gọi món.</p><div><span>Phục vụ tại chỗ</span><span>Có chỗ đậu xe</span><span>Phù hợp trẻ em</span></div></div>
              <button className="show-more" onClick={() => setShowMore(false)}>Thu gọn thực đơn <span>↑</span></button>
            </div>}
          </div>
          <p className="mock-note">* Dữ liệu minh họa, chưa được xác minh thực tế.</p>
        </section>
        <section className="card mini-map">
          <div className="card-title"><h2 className="detail-section-title">Địa chỉ quán</h2><button>Mở bản đồ lớn <Icon name="arrow" size={14}/></button></div>
          <div className="location-address"><span><Icon name="pin" size={20}/></span><div><b>Hủ Tiếu Bờ Kè</b><p>Số 128, đường Trần Văn Hoài, khu vực 4, phường Xuân Khánh, quận Ninh Kiều, thành phố Cần Thơ</p></div></div>
          <div className="map-preview"><div className="road r1"/><div className="road r2"/><button className="map-marker pos active"><Icon name="pin"/><span>4.8</span></button></div>
        </section>
        <section className="card sentiment-card"><div className="card-title"><div><span className="section-kicker">PHÂN TÍCH CẢM XÚC</span><h2>Khách hàng cảm thấy thế nào?</h2></div></div><div className="sentiment-visual"><div className="donut"><div><b>1.248</b><small>đánh giá</small></div></div><div className="sentiment-legend"><span><i className="green"/>Tích cực <b>92%</b></span><span><i className="yellow"/>Trung lập <b>6%</b></span><span><i className="red"/>Tiêu cực <b>2%</b></span></div></div></section>
      </div>
      <div className="detail-side">
        <section className="card reviews-card">
          <div className="card-title"><h2 className="detail-section-title">Cảm nhận từ thực khách</h2><span className="review-count">{filteredReviews.length} đánh giá</span></div>
          <div className="review-filters"><button className={reviewFilter === 0 ? 'active' : ''} onClick={() => { setReviewFilter(0); setShowMoreReviews(false) }}>Tất cả</button>{[5,4,3,2,1].map(value => <button key={value} className={reviewFilter === value ? 'active' : ''} onClick={() => { setReviewFilter(value); setShowMoreReviews(false) }}>{value} <span>★</span></button>)}</div>
          {visibleReviews.map(review => <article className="review" key={review.name}><span className="review-avatar">{review.initials}</span><div><header><b>{review.name}</b><span>★ {review.stars}.0</span></header><small>{review.date}</small><p>{review.content}</p></div></article>)}
          {!visibleReviews.length && <div className="reviews-empty">Chưa có đánh giá {reviewFilter} sao.</div>}
          {filteredReviews.length > 5 && <button className="more-reviews" onClick={() => setShowMoreReviews(!showMoreReviews)}>{showMoreReviews ? 'Thu gọn đánh giá' : `Xem thêm đánh giá (${filteredReviews.length - 5})`} <Icon name={showMoreReviews ? 'chevron' : 'arrow'} size={15}/></button>}
        </section>
        <section className="card review-form" id="write-review"><span className="section-kicker">CHIA SẺ CẢM NHẬN</span><h2>Viết đánh giá của bạn</h2><label>Tên của bạn<input placeholder="Nhập tên hiển thị"/></label><label>Đánh giá<div className="star-input">{[1,2,3,4,5].map(n => <button className={n <= stars ? 'on' : ''} key={n} onClick={() => setStars(n)}>★</button>)}</div></label><label>Nội dung<textarea placeholder="Món ăn và trải nghiệm của bạn thế nào?"/></label><button className="primary">Gửi đánh giá <Icon name="arrow" size={17}/></button></section>
      </div>
    </div>
  </main>
}

const kpis = [
  ['store','2.486','Tổng số quán ăn','+12%','blue'],
  ['users','34.820','Tổng số đánh giá','+18%','red'],
  ['check','81,4%','Bình luận tích cực','+3,2%','green'],
  ['map','42','Tỉnh / thành có dữ liệu','+5','yellow'],
]

function DashboardPage() {
  const bars = [88,82,78,74,68,64,59,53]
  return <main className="page-shell inner-page dashboard-page">
    <section className="page-intro"><div><span className="section-kicker">TỔNG QUAN DỮ LIỆU</span><h1>Ẩm thực Việt qua những con số</h1><p>Khám phá xu hướng đánh giá và cảm xúc của thực khách trên toàn quốc.</p></div><div className="dashboard-filters"><button><Icon name="map" size={17}/>Toàn quốc <Icon name="chevron" size={16}/></button><button><Icon name="calendar" size={17}/>12 tháng qua <Icon name="chevron" size={16}/></button></div></section>
    <div className="kpi-grid">{kpis.map(k => <article className="card kpi" key={k[2]}><span className={`kpi-icon ${k[4]}`}><Icon name={k[0]}/></span><div><small>{k[2]}</small><strong>{k[1]}</strong><p><b>{k[3]}</b> so với kỳ trước</p></div></article>)}</div>
    <div className="charts-grid">
      <section className="card chart-card donut-chart-card"><div className="card-title"><div><span className="section-kicker">CẢM XÚC</span><h2>Phân bố đánh giá</h2></div><button>•••</button></div><div className="big-donut"><div><b>34.820</b><small>Tổng đánh giá</small></div></div><div className="chart-legend"><span><i className="green"/>Tích cực <b>81,4%</b></span><span><i className="yellow"/>Trung lập <b>12,8%</b></span><span><i className="red"/>Tiêu cực <b>5,8%</b></span></div></section>
      <section className="card chart-card ranking-card"><div className="card-title"><div><span className="section-kicker">XẾP HẠNG</span><h2>Top quán có phản hồi tích cực</h2></div><button>Xuất dữ liệu</button></div><div className="horizontal-chart">{['Hủ Tiếu Bờ Kè','Phở Phố Cổ','Bún Bò Mệ Kéo','Bánh Xèo Cô Út','Cơm Tấm Sài Gòn'].map((n,i) => <div key={n}><span>{n}</span><div><i style={{width:`${92-i*5}%`}}/><b>{92-i*5}%</b></div></div>)}</div></section>
      <section className="card chart-card line-card"><div className="card-title"><div><span className="section-kicker">XU HƯỚNG</span><h2>Lượng đánh giá theo thời gian</h2></div><span className="chart-note"><i/>Lượt đánh giá</span></div><div className="line-chart"><div className="y-labels"><span>4K</span><span>3K</span><span>2K</span><span>1K</span><span>0</span></div><svg viewBox="0 0 700 230" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0EA5E9" stopOpacity=".3"/><stop offset="1" stopColor="#0EA5E9" stopOpacity="0"/></linearGradient></defs><path className="area" d="M0 190C80 175 95 140 160 150S245 90 315 110 390 60 460 80 540 25 600 55 660 25 700 22V230H0Z"/><path className="line" d="M0 190C80 175 95 140 160 150S245 90 315 110 390 60 460 80 540 25 600 55 660 25 700 22"/></svg><div className="x-labels"><span>T1</span><span>T3</span><span>T5</span><span>T7</span><span>T9</span><span>T11</span><span>T12</span></div></div></section>
      <section className="card chart-card province-card"><div className="card-title"><div><span className="section-kicker">KHU VỰC</span><h2>Điểm trung bình theo tỉnh thành</h2></div></div><div className="vertical-chart">{['Huế','Cần Thơ','Hà Nội','Đà Nẵng','TP.HCM','Đà Lạt','Hải Phòng','Nha Trang'].map((n,i) => <div key={n}><b>{(4.9-i*.11).toFixed(1)}</b><i style={{height:`${bars[i]}%`}}/><span>{n}</span></div>)}</div></section>
    </div><p className="data-note">* Toàn bộ số liệu trên trang là dữ liệu mô phỏng phục vụ thiết kế giao diện.</p>
  </main>
}

function MLPage() {
  const [model, setModel] = useState('SVM')
  const matrix = model === 'SVM' ? [[842,42,16],[55,263,32],[21,37,392]] : model === 'Naive Bayes' ? [[801,72,27],[84,221,45],[38,53,359]] : [[829,51,20],[62,251,37],[25,41,384]]
  return <main className="page-shell inner-page ml-page">
    <section className="ml-hero"><div><span className="section-kicker">THỰC NGHIỆM MACHINE LEARNING</span><h1>Đánh giá hiệu quả mô hình<br/><em>phân loại cảm xúc</em></h1><p>So sánh các thuật toán Machine Learning trên tập dữ liệu đánh giá quán ăn tiếng Việt.</p></div><div className="ml-illustration"><Icon name="flask" size={54}/><span className="node n1">+</span><span className="node n2">01</span><span className="node n3">Aa</span></div></section>
    <section className="dataset-strip card"><div><span className="dataset-icon"><Icon name="users"/></span><p><small>Tổng số mẫu</small><b>12.500</b></p></div><div><p><small>Tập huấn luyện</small><b>10.000 <em>80%</em></b></p></div><div><p><small>Tập kiểm thử</small><b>2.500 <em>20%</em></b></p></div><div className="class-count"><p><small>Ba lớp cảm xúc</small><span><i className="green"/>7.420</span><span><i className="yellow"/>2.860</span><span><i className="red"/>2.220</span></p></div></section>
    <div className="ml-grid">
      <section className="card performance-table"><div className="card-title"><div><span className="section-kicker">SO SÁNH HIỆU NĂNG</span><h2>Kết quả trên tập kiểm thử</h2></div><span className="sim-badge">Kết quả mô phỏng</span></div>
        <div className="table-wrap"><table><thead><tr><th>Mô hình</th><th>Accuracy</th><th>Macro F1</th><th>Precision</th><th>Recall</th></tr></thead><tbody>
          <tr><td><span className="model-dot nb"/>Naive Bayes</td><td>84,7%</td><td>82,3%</td><td>83,1%</td><td>81,9%</td></tr>
          <tr className="best"><td><span className="model-dot svm"/>SVM <small>Hiệu quả cao nhất</small></td><td><b>91,2%</b></td><td><b>89,8%</b></td><td>90,4%</td><td>89,3%</td></tr>
          <tr><td><span className="model-dot lr"/>Logistic Regression</td><td>88,9%</td><td>87,1%</td><td>87,8%</td><td>86,6%</td></tr>
        </tbody></table></div>
      </section>
      <section className="card compare-chart"><div className="card-title"><div><span className="section-kicker">TRỰC QUAN</span><h2>Accuracy & Macro F1</h2></div></div><div className="grouped-bars">{[['NB',84.7,82.3],['SVM',91.2,89.8],['LR',88.9,87.1]].map(x => <div key={x[0]}><div className="bar-pair"><i style={{height:`${Number(x[1])-55}%`}}/><i style={{height:`${Number(x[2])-55}%`}}/></div><span>{x[0]}</span></div>)}</div><div className="bar-legend"><span><i/>Accuracy</span><span><i/>Macro F1</span></div></section>
      <section className="card matrix-card"><div className="card-title"><div><span className="section-kicker">CONFUSION MATRIX</span><h2>Chi tiết dự đoán theo lớp</h2></div><select value={model} onChange={e=>setModel(e.target.value)}><option>Naive Bayes</option><option>SVM</option><option>Logistic Regression</option></select></div><div className="matrix-layout"><div className="axis-y">Nhãn thực tế</div><div className="matrix"><span/><b>Tích cực</b><b>Trung lập</b><b>Tiêu cực</b>{matrix.map((row,i) => <>{<b key={`l${i}`}>{['Tích cực','Trung lập','Tiêu cực'][i]}</b>}{row.map((v,j) => <i key={`${i}${j}`} className={i===j?'diag':''} style={{opacity:i===j ? .55 + v/2000 : .15 + v/500}}>{v}</i>)}</>)}</div><div className="axis-x">Nhãn dự đoán</div></div></section>
      <section className="card conclusion"><span className="conclusion-icon"><Icon name="check" size={25}/></span><div><span className="section-kicker">KẾT LUẬN THỰC NGHIỆM</span><h2>SVM cho kết quả nổi bật trên bộ dữ liệu mô phỏng</h2><p>Trong kết quả minh họa này, SVM đạt Accuracy 91,2% và Macro F1 89,8%, thể hiện sự cân bằng tốt giữa ba lớp cảm xúc. Kết luận cần được cập nhật theo kết quả huấn luyện thực tế.</p></div></section>
    </div>
  </main>
}

export default function App() {
  const [page, setPage] = useState<Page>('discover')
  const [focusReview, setFocusReview] = useState(false)
  const navigate = (next: Page) => { setPage(next); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openDetail = (review = false) => { setFocusReview(review); navigate('detail') }
  return <><Header page={page} setPage={navigate}/>{page === 'discover' && <DiscoverPage onDetail={() => openDetail(false)} onWriteReview={() => openDetail(true)}/>} {page === 'detail' && <DetailPage back={() => navigate('discover')} focusReview={focusReview}/>} {page === 'dashboard' && <DashboardPage/>} {page === 'ml' && <MLPage/>}<footer className="footer"><Logo onClick={() => navigate('discover')}/><p>Prototype nghiên cứu ứng dụng Machine Learning vào khám phá ẩm thực Việt.</p><span>© 2025 Vị Quê</span></footer></>
}
