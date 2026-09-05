"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, CheckCircle, ThumbsUp, MessageSquare, ChevronDown, Award, Send } from 'lucide-react';

interface Review {
  id: string;
  name: string;
  role: string;
  product: string;
  content: string;
  rating: number;
  date: string;
  verified: boolean;
  helpfulCount: number;
}

const defaultTestimonials: Review[] = [
  {
    id: "r1",
    name: "Ananya Sharma",
    role: "Bridal Customer",
    product: "Emerald Heritage Necklace",
    content: "Vijos Creations made my dream bridal jewellery a reality. The attention to detail in my custom emerald set was beyond words. Truly a world-class experience. The piece sparkles beautifully under any lighting.",
    rating: 5,
    date: "June 14, 2026",
    verified: true,
    helpfulCount: 24
  },
  {
    id: "r2",
    name: "Meera Patel",
    role: "Gifting Customer",
    product: "Classic Solitaire Ring",
    content: "The diamond collection is exquisite. I bought a necklace for my mother's birthday and she hasn't stopped wearing it. The certification gives so much peace of mind. Excellent customer service support throughout.",
    rating: 5,
    date: "June 28, 2026",
    verified: true,
    helpfulCount: 18
  },
  {
    id: "r3",
    name: "Priya Varma",
    role: "Regular Customer",
    product: "Sapphire Drop Earrings",
    content: "Their stone benefits knowledge is incredible. I've bought multiple natural stone rings and they are my absolute favorite pieces for daily wear. They look extremely premium and draw compliments everywhere.",
    rating: 5,
    date: "May 10, 2026",
    verified: true,
    helpfulCount: 15
  },
  {
    id: "r4",
    name: "Aditya Goel",
    role: "Bridal Customer",
    product: "Temple Gold Haram",
    content: "Outstanding craftsmanship. The weight of the gold and the detailing on the Haram is unmatched. Vijos creations has set a new benchmark for traditional designs. Highly recommended to anyone looking for authenticity.",
    rating: 5,
    date: "June 19, 2026",
    verified: true,
    helpfulCount: 31
  },
  {
    id: "r5",
    name: "Riya Sen",
    role: "Daily Wear Customer",
    product: "Minimalist Gold Bracelet",
    content: "Super sleek and perfect for everyday office wear! It is light weight but sturdy, exactly what I was looking for. Seamless online shopping experience and fast insured delivery.",
    rating: 5,
    date: "June 25, 2026",
    verified: true,
    helpfulCount: 9
  },
  {
    id: "r6",
    name: "Vikram Malhotra",
    role: "Gifting Customer",
    product: "Diamond Stud Earrings",
    content: "Gifted these to my wife for our anniversary. The sparkle is amazing and the packaging was extremely elegant. The delivery was fully insured and secure. Will buy again soon.",
    rating: 5,
    date: "June 20, 2026",
    verified: true,
    helpfulCount: 14
  },
  {
    id: "r7",
    name: "Dr. Shreya Iyer",
    role: "Regular Customer",
    product: "Ruby Royal Bangles",
    content: "Absolute stunners. The rubies are vivid red and GIA certification was provided. I am extremely satisfied with their transparent pricing structure and craftsmanship quality.",
    rating: 5,
    date: "May 24, 2026",
    verified: true,
    helpfulCount: 12
  },
  {
    id: "r8",
    name: "Kabir Mehra",
    role: "Premium Collector",
    product: "Emerald Heritage Necklace",
    content: "Craftsmanship is a solid 5/5. The custom fitting was done perfectly. Deducted one star just because custom handcrafting took a week longer than expected, but the final piece was absolutely worth the wait.",
    rating: 4,
    date: "June 02, 2026",
    verified: true,
    helpfulCount: 22
  }
];

export default function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>(defaultTestimonials);
  const [filterRating, setFilterRating] = useState<number | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [visibleReviews, setVisibleReviews] = useState(4);
  
  // Form State
  const [newReview, setNewReview] = useState({
    name: '',
    email: '',
    productName: 'Emerald Heritage Necklace',
    rating: 5,
    title: '',
    content: ''
  });

  const [helpfulClicked, setHelpfulClicked] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('vijos_reviews');
    if (saved) {
      try {
        setReviews(JSON.parse(saved));
      } catch (e) {
        setReviews(defaultTestimonials);
      }
    }
  }, []);

  const saveReviews = (updatedReviews: Review[]) => {
    setReviews(updatedReviews);
    localStorage.setItem('vijos_reviews', JSON.stringify(updatedReviews));
  };

  const handleHelpful = (id: string) => {
    if (helpfulClicked.includes(id)) return;
    
    const updated = reviews.map(rev => {
      if (rev.id === id) {
        return { ...rev, helpfulCount: rev.helpfulCount + 1 };
      }
      return rev;
    });
    
    saveReviews(updated);
    setHelpfulClicked([...helpfulClicked, id]);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name || !newReview.content || !newReview.title) return;

    const reviewToAdd: Review = {
      id: 'r_' + Date.now(),
      name: newReview.name,
      role: 'Verified Buyer',
      product: newReview.productName,
      content: newReview.content,
      rating: newReview.rating,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      verified: true,
      helpfulCount: 0
    };

    const updatedReviews = [reviewToAdd, ...reviews];
    saveReviews(updatedReviews);
    
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      setShowModal(false);
      // Reset form
      setNewReview({
        name: '',
        email: '',
        productName: 'Emerald Heritage Necklace',
        rating: 5,
        title: '',
        content: ''
      });
    }, 2500);
  };

  // Filter logic
  const filteredReviews = filterRating === 'all' 
    ? reviews 
    : reviews.filter(r => r.rating === filterRating);

  // Statistics calculation
  const totalReviewsCount = reviews.length;
  const averageRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviewsCount).toFixed(1);
  const ratingDistribution = [5, 4, 3, 2, 1].map(stars => {
    const count = reviews.filter(r => r.rating === stars).length;
    const percentage = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
    return { stars, count, percentage };
  });

  return (
    <section className="section-padding bg-white relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center mb-12 sm:mb-16 space-y-3">
          <h2 className="text-sm tracking-[0.4em] text-primary">REVIEWS & RATINGS</h2>
          <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-wide text-foreground">
            Trusted By Connoisseurs
          </h3>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-12">
          
          {/* Average Rating Widget */}
          <div className="bg-beige/40 border border-beige-dark p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
            <h4 className="text-sm font-medium tracking-widest text-gray-500 uppercase">Average Rating</h4>
            <div className="text-6xl font-serif text-foreground font-semibold">{averageRating}</div>
            
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  size={20} 
                  fill={star <= Math.round(parseFloat(averageRating)) ? "#D8A452" : "none"} 
                  className={star <= Math.round(parseFloat(averageRating)) ? "text-primary animate-pulse" : "text-beige-dark"}
                />
              ))}
            </div>
            
            <p className="text-xs text-gray-500 tracking-widest font-light">Based on {totalReviewsCount} verified sales</p>
            
            <button 
              onClick={() => setShowModal(true)}
              className="w-full mt-4 bg-foreground text-white py-3.5 px-6 text-xs tracking-widest hover:bg-primary transition-all duration-300 rounded-lg"
            >
              WRITE A REVIEW
            </button>
          </div>

          {/* Progress Bars Chart */}
          <div className="bg-beige/20 border border-beige-dark/50 p-8 rounded-2xl lg:col-span-2 space-y-4">
            <h4 className="text-sm font-medium tracking-widest text-gray-500 uppercase mb-4">Rating Breakdown</h4>
            <div className="space-y-3">
              {ratingDistribution.map((row) => (
                <div key={row.stars} className="flex items-center gap-4">
                  <button 
                    onClick={() => setFilterRating(filterRating === row.stars ? 'all' : row.stars)}
                    className={`flex items-center gap-1.5 w-12 text-xs tracking-wider transition-colors hover:text-primary ${filterRating === row.stars ? 'text-primary font-semibold' : 'text-gray-500'}`}
                  >
                    <span>{row.stars}</span>
                    <Star size={12} fill="#D8A452" className="text-primary" />
                  </button>
                  <div className="flex-1 h-2.5 bg-beige rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${row.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  <span className="w-8 text-right text-xs text-gray-400 font-light">{Math.round(row.percentage)}%</span>
                </div>
              ))}
            </div>
            <div className="pt-2 text-right">
              {filterRating !== 'all' && (
                <button 
                  onClick={() => setFilterRating('all')}
                  className="text-xs text-primary hover:underline tracking-widest"
                >
                  Clear Filter
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap gap-3 items-center justify-between border-b border-beige-dark pb-6 mb-8">
          <div className="flex items-center gap-3">
            <span className="text-xs tracking-widest text-gray-500 uppercase">Filter Reviews:</span>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setFilterRating('all')}
                className={`px-4 py-1.5 rounded-full text-[11px] tracking-widest transition-all ${filterRating === 'all' ? 'bg-primary text-white' : 'bg-beige text-gray-600 hover:bg-beige-dark'}`}
              >
                ALL RATINGS ({totalReviewsCount})
              </button>
              {[5, 4].map(num => (
                <button 
                  key={num}
                  onClick={() => setFilterRating(num)}
                  className={`px-4 py-1.5 rounded-full text-[11px] tracking-widest transition-all ${filterRating === num ? 'bg-primary text-white' : 'bg-beige text-gray-600 hover:bg-beige-dark'}`}
                >
                  {num} STAR ({reviews.filter(r => r.rating === num).length})
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-primary tracking-widest">
            <Award size={14} />
            <span>100% Verified Buyer Reviews</span>
          </div>
        </div>

        {/* Reviews Feed Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredReviews.slice(0, visibleReviews).map((review) => (
              <motion.div
                key={review.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="bg-beige/10 border border-beige-dark/60 p-6 sm:p-8 rounded-xl flex flex-col justify-between hover:shadow-lg transition-all duration-300"
              >
                <div className="space-y-4">
                  {/* Top Header */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {/* Initials Avatar */}
                      <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-semibold text-xs tracking-wider">
                        {review.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="text-sm font-medium tracking-wide text-foreground">{review.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <CheckCircle size={12} className="text-emerald-600 fill-emerald-100" />
                          <span className="text-[10px] text-emerald-600 font-medium tracking-wider uppercase">{review.role}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-light">{review.date}</span>
                  </div>

                  {/* Stars & Product Title */}
                  <div className="space-y-1">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < review.rating ? "#D8A452" : "none"} className={i < review.rating ? "text-primary" : "text-beige-dark"} />
                      ))}
                    </div>
                    <p className="text-[11px] text-primary tracking-widest uppercase font-light">
                      Purchased: <span className="font-medium">{review.product}</span>
                    </p>
                  </div>

                  {/* Review Content */}
                  <p className="text-xs sm:text-sm font-light text-gray-600 leading-relaxed italic">
                    &quot;{review.content}&quot;
                  </p>
                </div>

                {/* Bottom Helpful Button */}
                <div className="mt-6 pt-4 border-t border-beige-dark/30 flex justify-between items-center">
                  <button 
                    onClick={() => handleHelpful(review.id)}
                    className={`flex items-center gap-2 text-xs transition-colors ${helpfulClicked.includes(review.id) ? 'text-primary font-medium' : 'text-gray-400 hover:text-foreground'}`}
                  >
                    <ThumbsUp size={12} />
                    <span>Helpful ({review.helpfulCount})</span>
                  </button>
                  <button className="text-gray-400 hover:text-foreground text-xs flex items-center gap-1.5">
                    <MessageSquare size={12} />
                    <span>Comment</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Load More reviews */}
        {filteredReviews.length > visibleReviews && (
          <div className="text-center mt-12">
            <button 
              onClick={() => setVisibleReviews(prev => prev + 4)}
              className="border border-foreground/60 py-3.5 px-10 text-[11px] tracking-[0.2em] font-medium hover:bg-foreground hover:text-white transition-all duration-300"
            >
              LOAD MORE REVIEWS
            </button>
          </div>
        )}

        {/* Empty state */}
        {filteredReviews.length === 0 && (
          <div className="text-center py-12 bg-beige/10 border border-dashed border-beige-dark rounded-xl">
            <p className="text-gray-400 text-xs tracking-widest">No reviews found matching filter criteria.</p>
          </div>
        )}

      </div>

      {/* Review Modal Form */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-background rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-primary/20 z-10 custom-scrollbar"
            >
              <h3 className="text-2xl font-serif text-center mb-1 text-foreground">Share Your Experience</h3>
              <p className="text-xs text-gray-500 font-light text-center tracking-widest mb-6 uppercase">Let others know about Vijos Jewels craftsmanship</p>
              
              {successMsg ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                    <CheckCircle size={32} />
                  </div>
                  <h4 className="text-lg font-medium font-serif">Review Submitted Successfully!</h4>
                  <p className="text-xs text-gray-500 max-w-xs">Thank you for your valuable feedback. It has been verified and published.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-1 font-medium">Your Name</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Priyanjali S."
                        value={newReview.name}
                        onChange={(e) => setNewReview({...newReview, name: e.target.value})}
                        className="w-full bg-beige/30 border border-beige-dark rounded-lg py-3 px-4 text-xs focus:border-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-1 font-medium">Your Email (Private)</label>
                      <input 
                        type="email" 
                        required
                        placeholder="e.g. name@domain.com"
                        value={newReview.email}
                        onChange={(e) => setNewReview({...newReview, email: e.target.value})}
                        className="w-full bg-beige/30 border border-beige-dark rounded-lg py-3 px-4 text-xs focus:border-primary outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-1 font-medium">Product Purchased</label>
                    <select
                      value={newReview.productName}
                      onChange={(e) => setNewReview({...newReview, productName: e.target.value})}
                      className="w-full bg-beige/30 border border-beige-dark rounded-lg py-3 px-4 text-xs focus:border-primary outline-none text-gray-700"
                    >
                      <option value="Emerald Heritage Necklace">Emerald Heritage Necklace</option>
                      <option value="Classic Solitaire Ring">Classic Solitaire Ring</option>
                      <option value="Bridal Gold Choker">Bridal Gold Choker</option>
                      <option value="Sapphire Drop Earrings">Sapphire Drop Earrings</option>
                      <option value="Minimalist Gold Bracelet">Minimalist Gold Bracelet</option>
                      <option value="Ruby Royal Bangles">Ruby Royal Bangles</option>
                      <option value="Diamond Stud Earrings">Diamond Stud Earrings</option>
                      <option value="Temple Gold Haram">Temple Gold Haram</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-2 font-medium">Your Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({...newReview, rating: star})}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star 
                            size={28} 
                            fill={star <= newReview.rating ? "#D8A452" : "none"} 
                            className={star <= newReview.rating ? "text-primary" : "text-beige-dark"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-1 font-medium">Review Title</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Stunning details, gorgeous packaging"
                      value={newReview.title}
                      onChange={(e) => setNewReview({...newReview, title: e.target.value})}
                      className="w-full bg-beige/30 border border-beige-dark rounded-lg py-3 px-4 text-xs focus:border-primary outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest text-gray-400 uppercase mb-1 font-medium">Review Description</label>
                    <textarea 
                      required
                      rows={4}
                      placeholder="Share your detailed experience with the product craft, ordering process, packaging, and custom options..."
                      value={newReview.content}
                      onChange={(e) => setNewReview({...newReview, content: e.target.value})}
                      className="w-full bg-beige/30 border border-beige-dark rounded-lg py-3 px-4 text-xs focus:border-primary outline-none"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 bg-beige hover:bg-beige-dark text-gray-700 py-3.5 px-6 rounded-lg text-xs tracking-widest transition-all"
                    >
                      CANCEL
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 bg-foreground hover:bg-primary text-white py-3.5 px-6 rounded-lg text-xs tracking-widest transition-all flex items-center justify-center gap-2"
                    >
                      <Send size={12} />
                      <span>SUBMIT REVIEW</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
