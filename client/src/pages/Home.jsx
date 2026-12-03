import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApi } from '../lib/useApi';
import { specialtyIcon } from '../lib/specialtyIcons';
import { INDIA_CITY_INDEX } from '../lib/locations';
import { TREATMENT_INDEX } from '../lib/treatmentSearch';
import { COMPANY } from '../lib/company';
import Autocomplete from '../components/Autocomplete';
import SocialIcon from '../components/SocialIcon';
import Button from '../components/Button';
import Icon from '../components/Icon';
import SpecialtyArt from '../components/SpecialtyArt';
import SectionHeading from '../components/SectionHeading';
import FaqAccordion from '../components/FaqAccordion';
import CardMedia from '../components/CardMedia';
import HospitalCard from '../components/HospitalCard';
import DoctorCard from '../components/DoctorCard';
import DoctorCardCompact from '../components/DoctorCardCompact';
import { HOME_DOCTOR_SLUGS, SPECIAL_DOCTOR_SLUGS, pickBySlug } from '../lib/priorityDoctors';
import { featuredFirst } from '../lib/featuredHospitals';
import { ALL_GUIDE_SPECIALTIES } from '../data/treatmentCostGuides';
import { HOME_POPULAR_TREATMENTS } from '../data/homePopularTreatments';
import TestimonialCard from '../components/TestimonialCard';
import ConsultationForm from '../components/ConsultationForm';

const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuArQC0LyQMK8whY8IexzxlaaZSRBkSlNKlUF7QW5t1TCggVcJwugoLKqHMpdz37cfgSwZbZrL0zpYAudCoT49ZFP-aOltpdMEtZDbMhocUSUqIIORs1zzU5hnhfewV4362MmXgKD7S0zLlNX26iS6wPmRqCeNax0b7VX_5kgExbq_M--zaBI4CwvJ6PpOK36k1BoTBrSOdOQL7HHAeClOkD1V5z7CGvxhkRSsEeGn_Q0LuyLp-KqmKQ';

const CTA_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCufdBhQRB3aOi-VToAAVIXhTEN8OUX7P-OTTAH5l9YL9D7qXytVZguRJ3e1zthNkxvkbdP7Q0YzIphzUQEWMg4xVbh5a2QNWlTSaC-_TkZ6ELGpHTQ5HtWegTY006WpnQJQVNo8nt8100c50VcDOPxDmFUG2oAbv_HC48UUB8WV6-mjvrEH6RjaMsyfcxOypqu4Sssn6tqqGznJdgiBjMVt_GWgm8JFPYk6Ukb3DQWgDHJUjO1WXBd';

// Static content is stored as translation keys and resolved at render time,
// so switching language re-renders these lists in place.
const heroHighlights = ['home.hero.highlight1', 'home.hero.highlight2', 'home.hero.highlight3'];

const journeySteps = [
  { number: '01', icon: 'rate_review', key: 'step1' },
  { number: '02', icon: 'domain_verification', key: 'step2' },
  { number: '03', icon: 'flight_takeoff', key: 'step3' },
  { number: '04', icon: 'support_agent', key: 'step4' },
];

const patientServices = [
  { icon: 'clinical_notes', key: 'opinion' },
  { icon: 'stethoscope', key: 'preTravel' },
  { icon: 'approval', key: 'visa' },
  { icon: 'currency_exchange', key: 'money' },
  { icon: 'translate', key: 'interpreter' },
  { icon: 'airport_shuttle', key: 'transport' },
  { icon: 'hotel', key: 'stay' },
  { icon: 'local_pharmacy', key: 'admission' },
  { icon: 'personal_injury', key: 'nursing' },
];

const faqKeys = ['1', '2', '3', '4'];

// Four of the twelve real patient stories, chosen to spread across hospitals
// and treatments rather than clustering, for the home page's compact
// showcase — the rest are on /testimonials.
const HOME_TESTIMONIAL_NAMES = [
  'Mr. Mansoor Ismael Ibrahim',
  'Mrs. Ban Abed Ahmed',
  'Mr. Hazber Abdulrahman Khaleel',
  'Mr. Muthanna Mohammed Abbas Al Ghburi',
];

// Specialty cards with no treatment guide yet — they open the matching
// department's hospitals list instead.
const EXTRA_SPECIALTY_LINKS = {
  'Weight Loss Surgery': '/hospitals/treatment/bariatric-surgery',
  'Kidney Transplant': '/hospitals/treatment/kidney-transplant',
  'Cosmetic Surgery': '/hospitals/treatment/cosmetic-and-plastic-surgery',
};

export default function Home() {
  const { t } = useTranslation();
  // pageSize=300 for the same reason as doctors below: several featured
  // hospitals (Medanta, Max Saket) sort past the default 20 alphabetically.
  const { data: hospitals } = useApi('/hospitals?pageSize=300');
  // pageSize=300 rather than the default 20: the section below shows a fixed
  // set of named doctors (see HOME_DOCTOR_SLUGS), and several of them sort
  // well past the 20th row alphabetically, so the default page would silently
  // drop them from the homepage.
  const { data: doctors } = useApi('/doctors?pageSize=300');
  const { data: testimonials } = useApi('/testimonials');
  const navigate = useNavigate();

  const [specialtySearch, setSpecialtySearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');

  // The specialty grid below shows the nine specialties with a real cost
  // guide (client/src/data/treatmentCostGuides.js) rather than whatever
  // happens to have a treatments-table row — the three that used to appear
  // here (Bariatric Surgery, Dental, Transplant) were leftover placeholder
  // rows, not a considered list of the site's core specialties.
  const specialties = [...ALL_GUIDE_SPECIALTIES, ...Object.keys(EXTRA_SPECIALTY_LINKS)];

  // Derived from live data rather than hardcoded: the API filters city with an
  // exact match, so a chip for a city we have no hospitals in would dead-end.
  const cities = useMemo(() => {
    if (!hospitals) return [];
    return [...new Set(hospitals.map((h) => h.city).filter(Boolean))];
  }, [hospitals]);

  const homeDoctors = useMemo(() => pickBySlug(doctors, HOME_DOCTOR_SLUGS), [doctors]);
  const specialDoctors = useMemo(() => pickBySlug(doctors, SPECIAL_DOCTOR_SLUGS), [doctors]);

  // Mend Sure's highlighted hospitals lead both hospital sections below (see
  // featuredHospitals.js), rather than whichever come first alphabetically.
  const orderedHospitals = useMemo(() => featuredFirst(hospitals), [hospitals]);

  // A second, larger slice than the 3-hospital "Partner hospitals" section
  // above uses — this spotlight has room to show more of the network at once.
  const spotlightHospitals = orderedHospitals.slice(0, 6);

  // The seed data ships three rows explicitly named "Sample Patient" with
  // placeholder quote text (see server/db/seed.sql) — a stand-in for real,
  // consented patient stories, not content to publish. is_placeholder marks
  // exactly those rows, so this section simply doesn't render until real
  // ones replace them.
  const realTestimonials = useMemo(
    () => (testimonials || []).filter((item) => !item.is_placeholder),
    [testimonials]
  );

  // Four named patients for the home page's compact showcase, chosen rather
  // than just taking the first four the API returns — the full set lives on
  // /testimonials. Matched by name since testimonials have no slug; a name
  // with no match (API hasn't loaded yet) is silently skipped.
  const featuredTestimonials = useMemo(() => {
    const byName = new Map(realTestimonials.map((item) => [item.patient_name, item]));
    return HOME_TESTIMONIAL_NAMES.map((name) => byName.get(name)).filter(Boolean);
  }, [realTestimonials]);

  function handleHeroSearch(event) {
    event.preventDefault();
    if (specialtySearch.trim()) {
      navigate(`/treatments?specialty=${encodeURIComponent(specialtySearch.trim())}`);
    } else if (locationSearch.trim()) {
      navigate(`/hospitals?city=${encodeURIComponent(locationSearch.trim())}`);
    }
  }

  return (
    <div className="flex w-full flex-col">
      {/* 1. Hero + quick consultation form */}
      {/* The decorations are clipped by their own wrapper rather than by the
          section, so the city autocomplete can overflow the hero's bottom edge
          instead of being cut off mid-list. */}
      <section className="relative bg-primary px-space-md pt-space-2xl pb-space-3xl text-on-primary sm:px-space-xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-10"
            style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
          />
          <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-space-2xl lg:grid-cols-12">
          <div className="space-y-space-lg lg:col-span-7">
            <div className="inline-flex items-center gap-space-xs rounded-full bg-primary-container px-space-md py-space-2xs text-label-sm font-semibold tracking-wide text-on-primary-container">
              <Icon name="verified" className="!text-[16px]" />
              <span>{t('home.hero.badge')}</span>
            </div>

            <h1 className="text-headline-xl font-extrabold tracking-tight lg:text-5xl lg:leading-tight">
              {t('home.hero.titleLead')}{' '}
              <span className="text-secondary-container">{t('home.hero.titleHighlight')}</span>
            </h1>

            <p className="max-w-xl text-body-lg leading-relaxed text-primary-fixed-dim">
              {t('home.hero.subtitle')}
            </p>

            {/* Hero search disabled — set to true to restore. */}
            {false && (<form onSubmit={handleHeroSearch} className="flex flex-col gap-space-sm sm:flex-row">
              {/* Treatment/specialty search disabled — set to true to restore. */}
              {false && (<div className="flex-1">
                <Autocomplete
                  index={TREATMENT_INDEX}
                  value={specialtySearch}
                  onChange={setSpecialtySearch}
                  priority={specialties}
                  priorityLabel={t('home.hero.guideAvailable')}
                  icon="person_search"
                  suggestionIcon="stethoscope"
                  placeholder={t('home.hero.searchSpecialty')}
                  aria-label={t('home.hero.searchSpecialtyLabel')}
                  inputClassName="w-full rounded-lg bg-surface-container-lowest py-space-sm pr-space-md text-body-md text-on-surface focus:ring-2 focus:ring-secondary focus:outline-none"
                />
              </div>)}
              <div className="flex-1">
                <Autocomplete
                  index={INDIA_CITY_INDEX}
                  value={locationSearch}
                  onChange={setLocationSearch}
                  priority={cities}
                  priorityLabel={t('home.hero.partnerHospitals')}
                  icon="location_on"
                  placeholder={t('home.hero.searchCity')}
                  aria-label={t('home.hero.searchCityLabel')}
                  inputClassName="w-full rounded-lg bg-surface-container-lowest py-space-sm pr-space-md text-body-md text-on-surface focus:ring-2 focus:ring-secondary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-space-xs rounded-lg bg-secondary px-space-lg py-space-sm text-label-md text-on-secondary shadow-sm transition-colors hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed"
              >
                <Icon name="search" className="!text-[18px]" /> {t('home.hero.searchButton')}
              </button>
            </form>)}

            <div className="flex flex-wrap items-center gap-space-lg pt-space-sm text-label-md">
              {heroHighlights.map((item) => (
                <div key={item} className="flex items-center gap-space-xs">
                  <Icon name="check_circle" className="text-tertiary-fixed-dim" />
                  <span>{t(item)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-lowest p-space-lg text-on-surface shadow-xl lg:col-span-5">
            <div className="mb-space-lg">
              <h3 className="mb-space-3xs text-headline-md font-bold text-primary">
                {t('home.hero.formTitle')}
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                {t('home.hero.formSubtitle')}
              </p>
            </div>
            <ConsultationForm sourcePage="home-hero" />
          </div>
        </div>
      </section>

      {/* 2. Specialty grid */}
      {specialties.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-space-md py-space-3xl sm:px-space-xl">
          <SectionHeading
            eyebrow={t('home.specialties.eyebrow')}
            title={t('home.specialties.title', { count: specialties.length })}
            subtitle={t('home.specialties.subtitle')}
          />

          {/* Compact horizontal tiles: icon, name and a small "Explore" link,
              with a teal accent bar that slides in on hover. */}
          <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 lg:grid-cols-3">
            {specialties.map((specialty) => (
              <Link
                key={specialty}
                to={
                  EXTRA_SPECIALTY_LINKS[specialty] ||
                  `/treatments?specialty=${encodeURIComponent(specialty)}`
                }
                className="group relative flex items-center gap-space-md overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest px-space-md py-space-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-lg"
              >
                <span className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-secondary transition-transform duration-300 group-hover:scale-y-100" />
                <div className="flex h-14 w-14 shrink-0 items-center justify-center text-primary transition-transform duration-300 group-hover:scale-110">
                  <SpecialtyArt specialty={specialty} className="h-12 w-12" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-body-lg font-bold text-primary">{specialty}</h3>
                  <span className="text-label-sm font-medium text-secondary">
                    {t('common.exploreTreatments')}
                  </span>
                </div>
                <Icon
                  name="arrow_forward"
                  className="!text-[20px] shrink-0 text-on-surface-variant transition-all duration-300 group-hover:translate-x-1 group-hover:text-secondary"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. Popular treatments — real procedures from the nine specialty cost
          guides, not treatments-table rows (see homePopularTreatments.js for
          why: those were leftover placeholder seed data with no INR price at
          all, only a single USD figure). Static and unconditional for the
          same reason the specialty grid and guide pages are: it must not
          depend on /api/treatments to appear. */}
      <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
        <div className="mx-auto max-w-7xl">
          <div className="mb-space-2xl flex flex-col justify-between md:flex-row md:items-end">
            <div>
              <span className="mb-space-xs block text-label-sm font-bold tracking-widest text-secondary uppercase">
                {t('home.treatments.eyebrow')}
              </span>
              <h2 className="text-headline-lg font-bold text-primary">{t('home.treatments.title')}</h2>
            </div>
            <Button to="/treatments" variant="outline" className="mt-space-sm md:mt-0">
              {t('home.treatments.viewAll')}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 lg:grid-cols-3">
            {HOME_POPULAR_TREATMENTS.map((treatment) => (
              <Link
                key={treatment.name}
                to={treatment.to || `/treatments?specialty=${encodeURIComponent(treatment.specialty)}`}
                className="group flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm transition-all hover:shadow-xl"
              >
                <div>
                  <div className="mb-space-md">
                    <CardMedia
                      image={treatment.image}
                      alt={treatment.name}
                      label={treatment.specialty}
                      icon={treatment.icon || specialtyIcon(treatment.specialty)}
                    />
                  </div>

                  <div className="mb-space-xs flex items-center gap-space-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-primary">
                      <Icon name={treatment.icon || specialtyIcon(treatment.specialty)} className="!text-[24px]" />
                    </div>
                    <div>
                      <h3 className="text-headline-sm text-on-surface">
                        {t(`home.popular.${treatment.key}.name`, treatment.name)}
                      </h3>
                      <p className="text-body-sm text-on-surface-variant">
                        {t(`home.popular.${treatment.key}.specialty`, treatment.specialty)}
                      </p>
                    </div>
                  </div>

                  <p className="mb-space-md line-clamp-2 text-body-md text-on-surface-variant">
                    {t(`home.popular.${treatment.key}.description`, treatment.description)}
                  </p>

                  <div className="mb-space-lg space-y-space-xs rounded-lg bg-surface-container-low p-space-md">
                    <div className="flex items-center justify-between gap-space-sm text-body-sm">
                      <span className="font-medium text-on-surface-variant">
                        {t('home.popular.costInr', 'Cost in India (INR):')}
                      </span>
                      <span className="font-semibold text-on-surface">{treatment.inr}</span>
                    </div>
                    <div className="flex items-center justify-between gap-space-sm text-body-sm">
                      <span className="font-medium text-on-surface-variant">
                        {t('home.popular.costUsd', 'Cost in India (USD):')}
                      </span>
                      <span className="font-semibold text-on-surface">{treatment.usd}</span>
                    </div>
                  </div>
                </div>

                <span className="flex w-full items-center justify-center gap-space-xs rounded-lg bg-secondary px-space-md py-space-sm text-label-md text-on-secondary shadow-sm transition-colors group-hover:bg-secondary-fixed-dim group-hover:text-on-secondary-fixed">
                  {t('home.popular.cta', 'View Treatment & Pricing')}
                  <Icon name="arrow_forward" className="!text-[18px]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Partner hospitals — disabled; remove `false &&` to restore. */}
      {false && hospitals?.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-space-md py-space-3xl sm:px-space-xl">
          <div className="mb-space-2xl flex flex-col justify-between md:flex-row md:items-end">
            <div>
              <span className="mb-space-xs block text-label-sm font-bold tracking-widest text-secondary uppercase">
                {t('home.hospitals.eyebrow')}
              </span>
              <h2 className="text-headline-lg font-bold text-primary">{t('home.hospitals.title')}</h2>
            </div>
            <p className="mt-space-sm max-w-md text-body-md text-on-surface-variant md:mt-0">
              {t('home.hospitals.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-3">
            {orderedHospitals.slice(0, 3).map((hospital) => (
              <HospitalCard key={hospital.id} hospital={hospital} />
            ))}
          </div>
        </section>
      )}

      {/* 4b. Our Hospitals — a wider spotlight than the 3-card Partner
          hospitals section above, so more of the network is visible at a
          glance. */}
      {spotlightHospitals.length > 0 && (
        <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t('home.ourHospitals.eyebrow')}
              title={t('home.ourHospitals.title')}
              subtitle={t('home.ourHospitals.subtitle')}
            />
            <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 lg:grid-cols-3">
              {spotlightHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
            <div className="mt-space-2xl text-center">
              <Button to="/hospitals" variant="secondary">
                View All Hospitals
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Lowest quotes assured */}
      <section className="mx-auto w-full max-w-7xl px-space-md py-space-3xl sm:px-space-xl">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-container p-space-lg text-on-primary shadow-xl sm:p-space-2xl">
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-secondary/30 blur-2xl" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-space-xl lg:grid-cols-12">
            <div className="space-y-space-md lg:col-span-8">
              <span className="block text-label-sm font-bold tracking-widest text-secondary-container uppercase">
                {t('home.pricing.eyebrow')}
              </span>
              <h2 className="text-headline-lg font-bold">{t('home.pricing.title')}</h2>
              <p className="max-w-2xl text-body-lg leading-relaxed text-primary-fixed-dim">
                {t('home.pricing.body')}
              </p>

              <div className="grid grid-cols-1 gap-space-lg pt-space-md sm:grid-cols-3">
                {[
                  { value: t('home.pricing.stat1Value'), label: t('home.pricing.stat1Label') },
                  { value: t('home.pricing.stat2Value'), label: t('home.pricing.stat2Label') },
                  { value: t('home.pricing.stat3Value'), label: t('home.pricing.stat3Label') },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-surface-container-lowest/10 p-space-md backdrop-blur-md">
                    <div className="mb-space-3xs text-headline-md font-extrabold text-secondary-container">
                      {stat.value}
                    </div>
                    <div className="text-body-sm text-primary-fixed-dim">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start lg:col-span-4 lg:items-end">
              <div className="w-full max-w-sm space-y-space-md rounded-xl bg-surface p-space-lg text-on-surface shadow-xl">
                <h4 className="text-headline-sm font-bold text-primary">{t('home.pricing.cardTitle')}</h4>
                <p className="text-body-sm text-on-surface-variant">
                  {t('home.pricing.cardBody')}
                </p>
                <Button to="/contact" className="w-full">
                  <Icon name="upload_file" className="!text-[18px]" />
                  {t('home.pricing.cardButton')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Four-step care journey */}
      <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow={t('home.journey.eyebrow')}
            title={t('home.journey.title')}
            subtitle={t('home.journey.subtitle')}
          />

          <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-4">
            {journeySteps.map((step) => (
              <div
                key={step.number}
                className="relative flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm"
              >
                <div className="absolute -top-4 -left-4 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-label-md font-bold text-on-secondary shadow-md">
                  {step.number}
                </div>
                <div className="mb-space-lg pt-space-xs">
                  <div className="mb-space-md flex h-12 w-12 items-center justify-center rounded-lg bg-primary-fixed text-primary">
                    <Icon name={step.icon} className="!text-[24px]" />
                  </div>
                  <h3 className="mb-space-xs text-headline-sm font-bold text-primary">
                    {t(`home.journey.${step.key}Title`)}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant">
                    {t(`home.journey.${step.key}Text`)}
                  </p>
                </div>
                <div className="text-label-sm font-semibold text-secondary">
                  {t(`home.journey.${step.key}Meta`)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-space-2xl text-center">
            <Button to="/how-it-works" variant="secondary">
              {t('home.journey.cta')}
            </Button>
          </div>
        </div>
      </section>

      {/* 7. Our Doctors — a fixed set of named specialists rather than the
          whole 100+-doctor directory, in small cards sized to show all six at
          once instead of a scrolling row. See client/src/lib/priorityDoctors.js. */}
      {homeDoctors.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-space-md py-space-3xl sm:px-space-xl">
          <SectionHeading
            eyebrow={t('home.doctors.eyebrow')}
            title={t('home.doctors.title')}
            subtitle={t('home.doctors.subtitle')}
          />
          <div
            className="doctor-marquee overflow-hidden py-space-sm"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            }}
          >
            <div className="doctor-marquee-track flex w-max items-stretch" dir="ltr">
              {[...homeDoctors, ...homeDoctors].map((doctor, index) => (
                <div
                  key={`${doctor.id}-${index}`}
                  className="w-44 shrink-0 pr-space-md sm:w-52"
                  aria-hidden={index >= homeDoctors.length || undefined}
                >
                  <DoctorCardCompact doctor={doctor} />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-space-2xl text-center">
            <Button to="/doctors" variant="secondary">
              {t('home.doctors.cta')}
            </Button>
          </div>
        </section>
      )}

      {/* 7b. Our Special Doctors — four named specialists in full DoctorCards,
          a more prominent spotlight than the compact "Our Doctors" showcase
          above. See SPECIAL_DOCTOR_SLUGS in priorityDoctors.js. */}
      {/* Disabled — remove `false &&` to restore. */}
      {false && specialDoctors.length > 0 && (
        <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t('home.specialDoctors.eyebrow')}
              title={t('home.specialDoctors.title')}
              subtitle={t('home.specialDoctors.subtitle')}
            />
            <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 lg:grid-cols-4">
              {specialDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Patient services */}
      <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow={t('home.services.eyebrow')}
            title={t('home.services.title')}
            subtitle={t('home.services.subtitle')}
          />

          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 lg:grid-cols-3">
            {patientServices.map((service) => (
              <div
                key={service.key}
                className="flex h-full flex-col rounded-xl bg-surface-container-lowest p-space-lg shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-space-md flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
                  <Icon name={service.icon} className="!text-[24px]" />
                </div>
                <h3 className="mb-space-xs text-headline-sm font-bold text-balance text-primary">
                  {t(`home.services.${service.key}Title`)}
                </h3>
                <p className="text-body-sm text-on-surface-variant">
                  {t(`home.services.${service.key}Text`)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-space-2xl text-center">
            <Button to="/contact" variant="secondary">
              {t('home.services.cta')}
            </Button>
          </div>
        </div>
      </section>

      {/* 9. Cities */}
      {cities.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-space-md py-space-3xl text-center sm:px-space-xl">
          <SectionHeading
            eyebrow={t('home.cities.eyebrow')}
            title={t('home.cities.title')}
            subtitle={t('home.cities.subtitle')}
          />
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-primary text-on-primary shadow-xl">
            <div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { icon: 'public', title: 'Pan-India Coverage', text: 'Care available for patients from every state' },
                { icon: 'local_hospital', title: 'Accredited Hospitals', text: 'JCI & NABH partner hospitals you can trust' },
                { icon: 'support_agent', title: 'Guided Every Step', text: 'Travel, stay and treatment coordinated for you' },
              ].map((item) => (
                <div key={item.title} className="flex flex-col items-center gap-space-xs p-space-xl">
                  <div className="mb-space-xs flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-on-secondary">
                    <Icon name={item.icon} className="!text-[28px]" />
                  </div>
                  <h3 className="text-headline-sm font-bold">{item.title}</h3>
                  <p className="text-body-sm text-primary-fixed-dim">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="bg-white/5 p-space-lg">
              <Link
                to="/hospitals"
                className="inline-flex items-center gap-space-xs rounded-lg bg-secondary px-space-lg py-space-sm text-label-md font-semibold text-on-secondary shadow-sm transition-colors hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed"
              >
                <Icon name="location_on" className="!text-[18px]" /> We treat all over India
                <Icon name="arrow_forward" className="!text-[18px]" />
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-space-sm">
            {/* City chips disabled — remove `false &&` to restore. */}
            {false && cities.map((city) => (
              <Link
                key={city}
                to={`/hospitals?city=${encodeURIComponent(city)}`}
                className="rounded-full bg-surface-container-highest px-space-lg py-space-sm text-label-md text-on-surface transition-colors hover:bg-primary hover:text-on-primary"
              >
                {city}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 10. Testimonials */}
      {featuredTestimonials.length > 0 && (
        <section className="bg-surface-container-low px-space-md py-space-3xl sm:px-space-xl">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t('home.testimonials.eyebrow')}
              title={t('home.testimonials.title')}
              subtitle={t('home.testimonials.subtitle')}
            />
            <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 lg:grid-cols-4">
              {featuredTestimonials.map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>
            {realTestimonials.length > featuredTestimonials.length && (
              <div className="mt-space-xl text-center">
                <Link
                  to="/testimonials"
                  className="inline-flex items-center gap-space-2xs text-label-md font-semibold text-secondary hover:underline"
                >
                  {t('home.testimonials.viewAll')}
                  <Icon name="arrow_forward" className="!text-[18px]" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 11. FAQ */}
      <section className="mx-auto w-full max-w-4xl px-space-md py-space-3xl sm:px-space-xl">
        <SectionHeading
          eyebrow={t('home.faq.eyebrow')}
          title={t('home.faq.title')}
          subtitle={t('home.faq.subtitle')}
        />
        <FaqAccordion
          items={faqKeys.map((n) => ({ q: t(`home.faq.q${n}`), a: t(`home.faq.a${n}`) }))}
        />
      </section>

      {/* 12. Final CTA */}
      <section className="relative overflow-hidden bg-primary px-space-md py-space-3xl text-center text-on-primary sm:px-space-xl">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-5"
          style={{ backgroundImage: `url('${CTA_IMAGE}')` }}
        />
        <div className="relative z-10 mx-auto max-w-4xl space-y-space-lg">
          <span className="block text-label-sm font-bold tracking-widest text-secondary-container uppercase">
            {t('home.cta.eyebrow')}
          </span>
          <h2 className="text-headline-xl font-extrabold tracking-tight">{t('home.cta.title')}</h2>
          <p className="mx-auto max-w-2xl text-body-lg text-primary-fixed-dim">
            {t('home.cta.body')}
          </p>
          <div className="flex flex-wrap justify-center gap-space-md pt-space-sm">
            <Button to="/contact" className="px-space-xl py-space-md">
              {t('home.cta.book')}
              <Icon name="arrow_forward" className="!text-[18px]" />
            </Button>
            <a
              href={COMPANY.whatsapp.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-space-xs rounded-lg bg-primary-container px-space-xl py-space-md text-label-md text-on-primary-container transition-colors hover:bg-surface hover:text-on-surface"
            >
              <SocialIcon name="whatsapp" className="h-[18px] w-[18px]" />
              {t('home.cta.talk')}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
