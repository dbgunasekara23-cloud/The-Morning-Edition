'use client';

import React, { useState, useEffect } from 'react';
import { DailyEdition, Article } from '../types/newspaper';
import { Masthead } from '../components/Masthead';
import { LeadStory } from '../components/LeadStory';
import { SectionHeader } from '../components/SectionHeader';
import { ArticleCard } from '../components/ArticleCard';
import { DailyCuriosity } from '../components/DailyCuriosity';
import { EducationalFeature } from '../components/EducationalFeature';
import { ArticleModal } from '../components/ArticleModal';
import { NewspaperFooter } from '../components/NewspaperFooter';
import { ReaderFontSize } from '../components/FontSizeControl';
import { AuthBar } from '../components/AuthBar';
import { LoginModal } from '../components/LoginModal';
import { FallbackBanner } from '../components/FallbackBanner';
import { MobileHeader } from '../components/MobileHeader';
import { MobileBottomNav, MobileNavTab } from '../components/MobileBottomNav';
import { MobileSectionsDrawer } from '../components/MobileSectionsDrawer';
import { MobileArchiveModal } from '../components/MobileArchiveModal';
import { MobileSettingsModal } from '../components/MobileSettingsModal';
import { getSupabaseBrowserClient } from '../lib/supabase/browser-client';
import { EditionLoader, LoadedEditionResult } from '../lib/publishing/edition-loader';
import { getColomboDateString, getThreeRecentColomboDates, formatColomboMastheadDate } from '../lib/publishing/timezone';
import { EditionOption } from '../components/PastEditionsSelector';
import { Lock, Newspaper, Loader2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function NewspaperHome() {
  const [fontSize, setFontSize] = useState<ReaderFontSize>('normal');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Live Edition & Date Selection State
  const todayColombo = getColomboDateString();
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayColombo);
  const [editionOptions, setEditionOptions] = useState<EditionOption[]>(() =>
    getThreeRecentColomboDates().map((c) => ({
      dateStr: c.dateStr,
      relativeLabel: c.relativeLabel,
      displayDate: c.displayDate,
      isPublished: false,
    }))
  );
  const [liveEdition, setLiveEdition] = useState<DailyEdition | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [editionLoading, setEditionLoading] = useState(false);
  const [accessDeniedMessage, setAccessDeniedMessage] = useState<string | null>(null);

  // Mobile App Navigation State (< 768px)
  const [activeMobileTab, setActiveMobileTab] = useState<MobileNavTab>('home');
  const [isSectionsDrawerOpen, setIsSectionsDrawerOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Check Supabase Auth session on mount
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && session.user) {
          setIsAuthenticated(true);
          setUserEmail(session.user.email || null);
          loadPublishedEdition();
        } else {
          setIsAuthenticated(false);
          setUserEmail(null);
          setLiveEdition(null);
        }
      } catch (err) {
        console.error('Session retrieval error:', err);
      } finally {
        setAuthLoading(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session && session.user) {
        setIsAuthenticated(true);
        setUserEmail(session.user.email || null);
        loadPublishedEdition();
      } else {
        setIsAuthenticated(false);
        setUserEmail(null);
        setLiveEdition(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadPublishedEdition = async (dateToLoad?: string) => {
    setEditionLoading(true);
    setAccessDeniedMessage(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const loader = new EditionLoader(supabase);
      const today = getColomboDateString();
      const recentDates = getThreeRecentColomboDates();
      const candidateDateStrs = recentDates.map((d) => d.dateStr);

      // 1. Check which recent dates have published editions in Supabase
      const publishedDates = await loader.getPublishedDates(candidateDateStrs);
      const updatedOptions: EditionOption[] = recentDates.map((d) => ({
        dateStr: d.dateStr,
        relativeLabel: d.relativeLabel,
        displayDate: d.displayDate,
        isPublished: publishedDates.includes(d.dateStr),
      }));
      setEditionOptions(updatedOptions);

      // 2. Load the requested edition or latest published
      let result: LoadedEditionResult;
      if (dateToLoad) {
        setSelectedDateStr(dateToLoad);
        result = await loader.getEditionByDate(dateToLoad);
      } else {
        result = await loader.getLatestPublishedEdition();
        if (result.hasEdition && result.editionDate) {
          setSelectedDateStr(result.editionDate);
        } else {
          setSelectedDateStr(today);
        }
      }

      if (result.hasEdition && result.edition) {
        setLiveEdition(result.edition);
        setFallbackNotice(result.fallbackNotice || null);
      } else {
        setLiveEdition(null);
        if (result.error) {
          setAccessDeniedMessage(result.error);
        } else {
          setFallbackNotice(result.fallbackNotice || `No published edition available for this date.`);
        }
      }
    } catch (err) {
      console.error('Failed to load broadsheet:', err);
      setAccessDeniedMessage('Security restriction: You are not authorized to view this publication.');
    } finally {
      setEditionLoading(false);
    }
  };

  const handleSelectDate = (dateStr: string) => {
    loadPublishedEdition(dateStr);
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUserEmail(null);
    setLiveEdition(null);
    setFallbackNotice(null);
    setSelectedDateStr(getColomboDateString());
  };

  const handleReadMore = (article: Article) => {
    setSelectedArticle(article);
  };

  const handleCloseModal = () => {
    setSelectedArticle(null);
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans selection:bg-ink selection:text-white dark:selection:bg-[#EDF1F4] dark:selection:text-[#12171D] overflow-x-hidden">
      {/* 0. Mobile Sticky App Header (< 768px) */}
      <MobileHeader
        editionDate={liveEdition?.editionDate || formatColomboMastheadDate(selectedDateStr)}
        onOpenSections={() => {
          setIsSectionsDrawerOpen(true);
          setActiveMobileTab('sections');
        }}
      />

      {/* 1. Owner Authentication Bar (Desktop Only) */}
      <div className="hidden md:block">
        <AuthBar
          isAuthenticated={isAuthenticated}
          userEmail={userEmail}
          onOpenLogin={() => setIsLoginModalOpen(true)}
          onSignOut={handleSignOut}
        />
      </div>

      {/* 2. Fallback or Publication Notice */}
      {fallbackNotice && <FallbackBanner notice={fallbackNotice} />}

      {/* 3. Newspaper Masthead & Navigation (Desktop Only) */}
      <div id="top" className="hidden md:block">
        <Masthead
          fontSize={fontSize}
          setFontSize={setFontSize}
          editionDate={liveEdition?.editionDate || formatColomboMastheadDate(selectedDateStr)}
          editionTime={liveEdition?.editionTime || '07:00 Asia/Colombo'}
          volumeNumber={liveEdition?.volumeNumber || 'VOL. I'}
          issueNumber={liveEdition?.issueNumber || 1}
          editorialNotice={liveEdition?.editorialNotice || 'Single-User Daily Broad-Sheet · Asia/Colombo (UTC+05:30)'}
          motto={liveEdition?.motto || 'Veritas in Luce · Dedicated to Rigorous Truth, Human Progress, and Intellectual Breadth'}
          currentDateStr={selectedDateStr}
          todayDateStr={todayColombo}
          editionOptions={editionOptions}
          onSelectDate={handleSelectDate}
          isLoadingEdition={editionLoading}
        />
      </div>

      {/* 4. Main Newspaper Content / Access Gate */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-24 md:pb-8">
        {authLoading || editionLoading ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-ink-light dark:text-[#B4BEC8] animate-spin" />
            <p className="font-serif italic text-sm text-ink-light dark:text-[#B4BEC8]">
              Verifying editorial credentials and preparing broadsheet...
            </p>
          </div>
        ) : !isAuthenticated ? (
          /* ANONYMOUS ACCESS RESTRICTION BANNER */
          <div className="max-w-2xl mx-auto my-16 p-8 sm:p-12 border border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] rounded-lg text-center shadow-none">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-[#CBBBA7] dark:border-[#374450] flex items-center justify-center bg-[#E8DDCC] dark:bg-[#182028] text-ink dark:text-[#EDF1F4]">
              <Lock className="w-6 h-6 text-[#A65C3B] dark:text-[#D48B6A]" />
            </div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-ink dark:text-[#EDF1F4] mb-3">
              Private Broadsheet
            </h2>
            <div className="w-16 h-0.5 bg-[#A65C3B] dark:bg-[#D48B6A] mx-auto mb-4" />
            <p className="font-serif text-base text-[#705F52] dark:text-[#C0B7AC] leading-relaxed mb-6 italic">
              The Morning Edition is a private, single-user newspaper published daily at 07:00 Asia/Colombo.
              Content is strictly restricted to the authorized owner.
            </p>
            <p className="font-sans text-xs text-[#705F52] dark:text-[#8E9BA7] mb-8 uppercase tracking-widest">
              No Public Access · Row-Level Security Enforced
            </p>
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-6 py-3 bg-[#30251F] hover:bg-[#A65C3B] text-white dark:bg-[#EDF1F4] dark:hover:bg-white dark:text-[#12171D] font-sans text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors"
            >
              Sign In with Authorized Credentials
            </button>
          </div>
        ) : accessDeniedMessage ? (
          /* SIGNED IN BUT UNAUTHORIZED NON-OWNER ACCESS */
          <div className="max-w-2xl mx-auto my-16 p-8 border border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#182028] rounded-lg text-center">
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center text-[#A65C3B] dark:text-[#D48B6A]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink dark:text-[#EDF1F4] mb-2">
              Unauthorized Account
            </h2>
            <p className="font-sans text-xs text-[#705F52] dark:text-[#C0B7AC] leading-relaxed mb-6">
              You are signed in as <span className="font-semibold text-ink dark:text-[#EDF1F4]">{userEmail}</span>, which is not the registered owner of this broadsheet.
              Row-Level Security has withheld all edition data.
            </p>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-[#30251F] hover:bg-[#A65C3B] text-white dark:bg-[#EDF1F4] dark:hover:bg-white dark:text-[#12171D] font-sans text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors"
            >
              Sign Out
            </button>
          </div>
        ) : liveEdition ? (
          /* AUTHENTICATED OWNER VIEW: REAL PUBLISHED BROAD-SHEET */
          <>
            {/* 1. LEAD STORY */}
            <LeadStory
              article={liveEdition.leadStory}
              onReadMore={handleReadMore}
            />

            {/* 2. AI & MACHINE LEARNING SECTION */}
            {liveEdition.aiMlArticles.length > 0 && (
              <section id="ai-ml" className="mb-8 scroll-mt-16 md:scroll-mt-6">
                <SectionHeader
                  sectionCode="SECTION B"
                  title="AI & Machine Learning"
                  articleCount={liveEdition.aiMlArticles.length}
                  subtitle="Frontier Architectures, Mathematical Reasoning & Algorithmic Scalability"
                />

                {liveEdition.aiMlArticles.length <= 2 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {liveEdition.aiMlArticles.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        onReadMore={handleReadMore}
                        variant="horizontal"
                      />
                    ))}
                  </div>
                ) : liveEdition.aiMlArticles.length === 3 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {liveEdition.aiMlArticles.map((article, idx) => (
                      <div
                        key={article.id}
                        className={idx < 2 ? 'md:border-r md:border-rule dark:md:border-[#374450] md:pr-6' : ''}
                      >
                        <ArticleCard
                          article={article}
                          onReadMore={handleReadMore}
                          variant="standard"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  /* 4+ articles: balanced 2-column layout */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Lead Article + Supporting Dispatch */}
                    <div className="lg:col-span-7 space-y-3.5">
                      <ArticleCard
                        article={liveEdition.aiMlArticles[0]}
                        onReadMore={handleReadMore}
                        variant={liveEdition.aiMlArticles[0].imageUrl ? "featured" : "horizontal"}
                      />
                      {liveEdition.aiMlArticles[2] && (
                        <ArticleCard
                          article={liveEdition.aiMlArticles[2]}
                          onReadMore={handleReadMore}
                          variant="horizontal"
                        />
                      )}
                    </div>

                    {/* Right: Secondary Dispatch + Compact News Briefs */}
                    <div className="lg:col-span-5 lg:border-l lg:border-rule dark:lg:border-[#374450] lg:pl-6 space-y-3.5">
                      {liveEdition.aiMlArticles[1] && (
                        <ArticleCard
                          article={liveEdition.aiMlArticles[1]}
                          onReadMore={handleReadMore}
                          variant="horizontal"
                        />
                      )}

                      {liveEdition.aiMlArticles.slice(3).length > 0 && (
                        <div className="pt-2.5 border-t border-rule dark:border-[#374450]">
                          <span className="block text-[10px] font-sans font-bold uppercase tracking-widest text-ink-muted dark:text-[#8E9BA7] mb-2">
                            Section Dispatches & Briefs
                          </span>
                          <div className="space-y-1">
                            {liveEdition.aiMlArticles.slice(3).map((article) => (
                              <ArticleCard
                                key={article.id}
                                article={article}
                                onReadMore={handleReadMore}
                                variant="brief"
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 3. TECHNOLOGY & SOFTWARE SECTION */}
            {liveEdition.techArticles.length > 0 && (
              <section id="tech-software" className="mb-8 scroll-mt-16 md:scroll-mt-6">
                <SectionHeader
                  sectionCode="SECTION C"
                  title="Technology & Software"
                  articleCount={liveEdition.techArticles.length}
                  subtitle="Systems Craft, Infrastructure, Capabilities & Database Engineering"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Primary System Feature + Supporting Story */}
                  <div className="lg:col-span-6 space-y-3.5">
                    <ArticleCard
                      article={liveEdition.techArticles[0]}
                      onReadMore={handleReadMore}
                      variant="horizontal"
                    />
                    {liveEdition.techArticles[2] && (
                      <ArticleCard
                        article={liveEdition.techArticles[2]}
                        onReadMore={handleReadMore}
                        variant="horizontal"
                      />
                    )}
                  </div>

                  {/* Right Column: Secondary System Feature + Supporting Briefs */}
                  <div className="lg:col-span-6 lg:border-l lg:border-rule dark:lg:border-[#374450] lg:pl-6 space-y-3.5">
                    {liveEdition.techArticles[1] && (
                      <ArticleCard
                        article={liveEdition.techArticles[1]}
                        onReadMore={handleReadMore}
                        variant="horizontal"
                      />
                    )}
                    {liveEdition.techArticles[3] && (
                      <ArticleCard
                        article={liveEdition.techArticles[3]}
                        onReadMore={handleReadMore}
                        variant={liveEdition.techArticles.length > 4 ? "brief" : "horizontal"}
                      />
                    )}
                    {liveEdition.techArticles.slice(4).map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        onReadMore={handleReadMore}
                        variant="brief"
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 4. WORLD NEWS SECTION */}
            {liveEdition.worldArticles.length > 0 && (
              <section id="world-news" className="mb-8 scroll-mt-16 md:scroll-mt-6">
                <SectionHeader
                  sectionCode="SECTION D"
                  title="World News"
                  articleCount={liveEdition.worldArticles.length}
                  subtitle="International Infrastructure, Oceanic Research & Global Commerce"
                />

                {liveEdition.worldArticles.length === 3 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {liveEdition.worldArticles.map((article, idx) => (
                      <div
                        key={article.id}
                        className={idx < 2 ? 'md:border-r md:border-rule dark:md:border-[#374450] md:pr-6' : ''}
                      >
                        <ArticleCard
                          article={article}
                          onReadMore={handleReadMore}
                          variant={article.imageUrl ? "standard" : "horizontal"}
                        />
                      </div>
                    ))}
                  </div>
                ) : liveEdition.worldArticles.length <= 2 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {liveEdition.worldArticles.map((article, idx) => (
                      <div
                        key={article.id}
                        className={idx === 0 && liveEdition.worldArticles.length > 1 ? 'md:border-r md:border-rule dark:md:border-[#374450] md:pr-8' : ''}
                      >
                        <ArticleCard
                          article={article}
                          onReadMore={handleReadMore}
                          variant="horizontal"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  /* 4+ articles: balanced 2-column layout */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3.5">
                      <ArticleCard
                        article={liveEdition.worldArticles[0]}
                        onReadMore={handleReadMore}
                        variant={liveEdition.worldArticles[0].imageUrl ? "featured" : "horizontal"}
                      />
                      {liveEdition.worldArticles[2] && (
                        <ArticleCard
                          article={liveEdition.worldArticles[2]}
                          onReadMore={handleReadMore}
                          variant="horizontal"
                        />
                      )}
                    </div>
                    <div className="lg:col-span-5 lg:border-l lg:border-rule dark:lg:border-[#374450] lg:pl-6 space-y-3.5">
                      {liveEdition.worldArticles[1] && (
                        <ArticleCard
                          article={liveEdition.worldArticles[1]}
                          onReadMore={handleReadMore}
                          variant="horizontal"
                        />
                      )}
                      {liveEdition.worldArticles.slice(3).map((article) => (
                        <ArticleCard
                          key={article.id}
                          article={article}
                          onReadMore={handleReadMore}
                          variant="brief"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 5. GOOD NEWS SECTION */}
            {liveEdition.goodNewsArticles.length > 0 && (
              <section id="good-news" className="mb-8 scroll-mt-16 md:scroll-mt-6">
                <SectionHeader
                  sectionCode="SECTION E"
                  title="Good News & Human Progress"
                  articleCount={liveEdition.goodNewsArticles.length}
                  subtitle="Constructive Milestones, Global Health & Planetary Restoration"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  {liveEdition.goodNewsArticles.map((article, index) => (
                    <div
                      key={article.id}
                      className={index === 0 && liveEdition.goodNewsArticles.length > 1 ? 'md:border-r md:border-rule dark:md:border-[#374450] md:pr-6' : ''}
                    >
                      <ArticleCard
                        article={article}
                        onReadMore={handleReadMore}
                        variant="horizontal"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. THE DAILY CURIOSITY */}
            {liveEdition.dailyCuriosity && (
              <DailyCuriosity curiosity={liveEdition.dailyCuriosity} />
            )}

            {/* 7. ONE THING WORTH LEARNING */}
            {liveEdition.learningFeature && (
              <EducationalFeature
                article={liveEdition.learningFeature}
                onReadMore={handleReadMore}
              />
            )}
          </>
        ) : (
          /* AWAITING FIRST PUBLICATION */
          <div className="max-w-xl mx-auto my-16 p-8 border border-[#CBBBA7] dark:border-[#374450] text-center bg-[#FFFAF2] dark:bg-[#1D252E] rounded-lg shadow-none">
            <Newspaper className="w-10 h-10 mx-auto text-[#A65C3B] dark:text-[#D48B6A] mb-3 opacity-90" />
            <h3 className="font-serif text-xl font-bold mb-2 text-ink dark:text-[#EDF1F4]">No Published Editions Yet</h3>
            <p className="font-serif italic text-xs text-[#705F52] dark:text-[#B4BEC8] leading-relaxed mb-4">
              Your broadsheet is connected and authenticated. The daily edition will publish automatically at 07:00 Asia/Colombo.
            </p>
          </div>
        )}
      </main>

      {/* 5. Colophon & Footer */}
      <NewspaperFooter />

      {/* 6. Interactive Reader Modal */}
      <ArticleModal
        article={selectedArticle}
        onClose={handleCloseModal}
        fontSize={fontSize}
      />

      {/* 7. Owner Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => {
          setIsAuthenticated(true);
          loadPublishedEdition();
        }}
      />

      {/* 8. Mobile Fixed Bottom Navigation Bar (< 768px) */}
      <MobileBottomNav
        activeTab={activeMobileTab}
        onSelectHome={() => {
          setActiveMobileTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSections={() => {
          setActiveMobileTab('sections');
          setIsSectionsDrawerOpen(true);
        }}
        onOpenArchive={() => {
          setActiveMobileTab('archive');
          setIsArchiveModalOpen(true);
        }}
        onOpenSettings={() => {
          setActiveMobileTab('settings');
          setIsSettingsModalOpen(true);
        }}
      />

      {/* 9. Mobile Drawers & Panels */}
      <MobileSectionsDrawer
        isOpen={isSectionsDrawerOpen}
        onClose={() => {
          setIsSectionsDrawerOpen(false);
          setActiveMobileTab('home');
        }}
      />

      <MobileArchiveModal
        isOpen={isArchiveModalOpen}
        onClose={() => {
          setIsArchiveModalOpen(false);
          setActiveMobileTab('home');
        }}
        currentDateStr={selectedDateStr}
        todayDateStr={todayColombo}
        options={editionOptions}
        onSelectDate={handleSelectDate}
        isLoading={editionLoading}
      />

      <MobileSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => {
          setIsSettingsModalOpen(false);
          setActiveMobileTab('home');
        }}
        fontSize={fontSize}
        setFontSize={setFontSize}
        isAuthenticated={isAuthenticated}
        userEmail={userEmail}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
