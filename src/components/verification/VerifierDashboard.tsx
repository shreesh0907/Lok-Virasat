'use client';

import './VerifierDashboard.css';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  MapPin,
  ShieldCheck,
  X,
  XCircle,
  Mic,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';

import {
  ConditionReport,
  HeritageLead,
} from '@/types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000';

type Filter =
  | 'all'
  | 'needs-documentation'
  | 'claimed'
  | 'documented'
  | 'verified';

interface ApiHeritageLead {
  id: string;

  name: string;

  description: string;

  category: HeritageLead['category'];

  approximate_location: [
    number,
    number
  ];

  village_or_area: string;

  submitted_by: string;

  submitted_at?: string | null;

  status: HeritageLead['status'];

  assigned_contributor?: string | null;

  /*
   * Permanent Cloudinary image URLs.
   */
  photos?: string[] | null;

  historical_information?: string | null;

  location_verified?: boolean | null;

  verified_coordinates?:
    | [number, number]
    | null;

  storyteller_name?: string | null;

  language?: string | null;

  supporting_evidence?: string | null;
}

interface ApiConditionReport {
  id: string;

  site_id: string;

  issue_type: string;

  photo_url: string;

  verified: boolean;

  resolved: boolean;

  description: string;

  created_at?: string | null;
}

function mapApiLeadToFrontend(
  lead: ApiHeritageLead
): HeritageLead {
  return {
    id: lead.id,

    name: lead.name,

    description: lead.description,

    category: lead.category,

    approximateLocation:
      lead.approximate_location,

    villageOrArea:
      lead.village_or_area,

    submittedBy:
      lead.submitted_by,

    submittedAt:
      lead.submitted_at ||
      new Date().toISOString(),

    status:
      lead.status,

    assignedContributor:
      lead.assigned_contributor ||
      undefined,

    /*
     * Cloudinary URLs.
     */
    photos:
      lead.photos &&
      lead.photos.length > 0
        ? lead.photos
        : undefined,

    historicalInformation:
      lead.historical_information ||
      undefined,

    locationVerified:
      lead.location_verified ??
      undefined,

    verifiedCoordinates:
      lead.verified_coordinates ??
      undefined,

    storytellerName:
      lead.storyteller_name ||
      undefined,

    language:
      lead.language ||
      undefined,

    supportingEvidence:
      lead.supporting_evidence ||
      undefined,
  };
}

function mapApiConditionReportToFrontend(
  report: ApiConditionReport
): ConditionReport {
  return {
    id: report.id,

    siteId: report.site_id,

    issueType:
      report.issue_type as ConditionReport['issueType'],

    photoUrl:
      report.photo_url,

    verified:
      report.verified,

    resolved:
      report.resolved,

    description:
      report.description,

    createdAt:
      report.created_at ||
      undefined,
  };
}

function StatusBadge({
  status,
}: {
  status: HeritageLead['status'];
}) {
  const config = {
    'needs-documentation': {
      label: 'Needs Documentation',
      className: 'status-needs',
    },

    claimed: {
      label: 'Claimed',
      className: 'status-claimed',
    },

    documented: {
      label: 'Pending Verification',
      className: 'status-pending',
    },

    verified: {
      label: 'Verified',
      className: 'status-verified',
    },
  };

  const current =
    config[status];

  return (
    <span
      className={`status-badge ${current.className}`}
    >
      {current.label}
    </span>
  );
}

export default function VerifierDashboard() {
  const [leads, setLeads] =
    useState<HeritageLead[]>([]);

  const [filter, setFilter] =
    useState<Filter>('all');

  const [selectedLead, setSelectedLead] =
    useState<HeritageLead | null>(null);

  const [rejecting, setRejecting] =
    useState(false);

  const [rejectionReason, setRejectionReason] =
    useState('');

  const [loaded, setLoaded] =
    useState(false);

  const [conditionReports, setConditionReports] =
    useState<ConditionReport[]>([]);

  const [selectedReport, setSelectedReport] =
    useState<ConditionReport | null>(null);

  const [updatingConditionReport, setUpdatingConditionReport] =
    useState(false);

  const [updatingLead, setUpdatingLead] =
    useState(false);

  /*
   * =========================================================
   * LOAD HERITAGE LEADS
   * =========================================================
   */

  useEffect(() => {
    let cancelled = false;

    async function loadLeads() {
      try {
        const response =
          await fetch(
            `${API_URL}/api/leads/`,
            {
              cache: 'no-store',
            }
          );

        if (!response.ok) {
          throw new Error(
            `Backend returned ${response.status}`
          );
        }

        const data =
          (await response.json()) as ApiHeritageLead[];

        if (!Array.isArray(data)) {
          throw new Error(
            'Invalid heritage leads response'
          );
        }

        if (!cancelled) {
          setLeads(
            data.map(
              mapApiLeadToFrontend
            )
          );
        }
      } catch (error) {
        console.error(
          'Failed to load heritage leads from backend:',
          error
        );

        if (!cancelled) {
          setLeads([]);
        }
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    loadLeads();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * =========================================================
   * LOAD CONDITION REPORTS
   * =========================================================
   */

  useEffect(() => {
    let cancelled = false;

    async function loadConditionReports() {
      try {
        const response =
          await fetch(
            `${API_URL}/api/condition-reports/`,
            {
              cache: 'no-store',
            }
          );

        if (!response.ok) {
          throw new Error(
            `Backend returned ${response.status}`
          );
        }

        const data =
          await response.json();

        if (
          !cancelled &&
          Array.isArray(data)
        ) {
          const reports =
            data
              .map(
                (
                  report: ApiConditionReport
                ) =>
                  mapApiConditionReportToFrontend(
                    report
                  )
              )
              /*
               * Already resolved reports should not
               * appear in the active verifier queue.
               */
              .filter(
                (
                  report: ConditionReport
                ) =>
                  !report.resolved
              );

          setConditionReports(
            reports
          );
        }
      } catch (error) {
        console.error(
          'Failed to load condition reports from backend:',
          error
        );

        if (!cancelled) {
          setConditionReports([]);
        }
      }
    }

    loadConditionReports();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * =========================================================
   * FILTERED LEADS
   * =========================================================
   */

  const filteredLeads =
    useMemo(() => {
      if (filter === 'all') {
        return leads;
      }

      return leads.filter(
        (lead) =>
          lead.status === filter
      );
    }, [leads, filter]);

  /*
   * =========================================================
   * COUNTS
   * =========================================================
   */

  const pendingCount =
    leads.filter(
      (lead) =>
        lead.status ===
        'documented'
    ).length;

  const verifiedCount =
    leads.filter(
      (lead) =>
        lead.status ===
        'verified'
    ).length;

  const claimedCount =
    leads.filter(
      (lead) =>
        lead.status ===
        'claimed'
    ).length;

  /*
   * =========================================================
   * UPDATE LEAD STATUS
   * =========================================================
   */

  const updateLeadStatus = async (
    lead: HeritageLead,
    status: HeritageLead['status']
  ) => {
    const response =
      await fetch(
        `${API_URL}/api/leads/${lead.id}/status`,
        {
          method: 'PATCH',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            status,

            assigned_contributor:
              lead.assignedContributor ||
              null,
          }),
        }
      );

    if (!response.ok) {
      let detail =
        `Backend returned ${response.status}`;

      try {
        const data =
          await response.json();

        if (
          typeof data?.detail ===
          'string'
        ) {
          detail =
            data.detail;
        }
      } catch {
        // Keep default error.
      }

      throw new Error(detail);
    }

    const data =
      (await response.json()) as ApiHeritageLead;

    return mapApiLeadToFrontend(
      data
    );
  };

  /*
   * =========================================================
   * APPROVE LEAD
   * =========================================================
   */

  const approveLead = async (
    lead: HeritageLead
  ) => {
    if (updatingLead) return;

    try {
      setUpdatingLead(true);

      const updated =
        await updateLeadStatus(
          lead,
          'verified'
        );

      setLeads(
        (current) =>
          current.map(
            (item) =>
              item.id ===
              updated.id
                ? {
                    ...updated,

                    /*
                     * Preserve evidence URLs immediately.
                     * This also protects the UI if the lead
                     * response does not yet return photos.
                     */
                    photos:
                      updated.photos ||
                      lead.photos,
                  }
                : item
          )
      );

      setSelectedLead(null);

      setRejecting(false);

      setRejectionReason('');
    } catch (error) {
      console.error(
        'Failed to verify heritage lead:',
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : 'Could not verify the submission. Please try again.'
      );
    } finally {
      setUpdatingLead(false);
    }
  };

  /*
   * =========================================================
   * REJECT LEAD
   * =========================================================
   */

  const rejectLead = async (
    lead: HeritageLead
  ) => {
    if (updatingLead) return;

    try {
      setUpdatingLead(true);

      const updated =
        await updateLeadStatus(
          lead,
          'claimed'
        );

      setLeads(
        (current) =>
          current.map(
            (item) =>
              item.id ===
              updated.id
                ? {
                    ...updated,
                    photos:
                      updated.photos ||
                      lead.photos,
                  }
                : item
          )
      );

      setSelectedLead(null);

      setRejecting(false);

      setRejectionReason('');
    } catch (error) {
      console.error(
        'Failed to reject heritage lead:',
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : 'Could not reject the submission. Please try again.'
      );
    } finally {
      setUpdatingLead(false);
    }
  };

  /*
   * =========================================================
   * OPEN LEAD REVIEW
   * =========================================================
   */

  const openReview = (
    lead: HeritageLead
  ) => {
    setSelectedLead(lead);

    setRejecting(false);

    setRejectionReason('');
  };

  /*
   * =========================================================
   * RESOLVE CONDITION REPORT
   * =========================================================
   */

  const closeConditionReport =
    async (
      reportId: string
    ) => {
      if (
        updatingConditionReport
      ) {
        return;
      }

      try {
        setUpdatingConditionReport(
          true
        );

        const response =
          await fetch(
            `${API_URL}/api/condition-reports/${reportId}?resolved=true`,
            {
              method: 'PATCH',
            }
          );

        if (!response.ok) {
          let detail =
            `Backend returned ${response.status}`;

          try {
            const data =
              await response.json();

            if (
              typeof data?.detail ===
              'string'
            ) {
              detail =
                data.detail;
            }
          } catch {
            // Keep default.
          }

          throw new Error(
            detail
          );
        }

        /*
         * Remove the resolved report
         * from the active queue.
         */
        setConditionReports(
          (current) =>
            current.filter(
              (report) =>
                report.id !==
                reportId
            )
        );

        setSelectedReport(null);
      } catch (error) {
        console.error(
          'Failed to resolve condition report:',
          error
        );

        alert(
          error instanceof Error
            ? error.message
            : 'Could not update the condition report. Please try again.'
        );
      } finally {
        setUpdatingConditionReport(
          false
        );
      }
    };

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <main className="verification-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <section className="verification-header">

        <div className="verification-header-inner">

          <div className="verification-header-row">

            <div>

              <p className="portal-label">
                Moderator Portal
              </p>

              <h1 className="verification-title">
                Heritage Verification
              </h1>

              <p className="verification-subtitle">
                Review community-documented heritage
                submissions before they become trusted
                LokVirasat records.
              </p>

            </div>

            <div className="moderator-access">

              <ShieldCheck className="h-5 w-5" />

              <div>

                <p className="moderator-access-label">
                  Moderator Access
                </p>

                <p className="moderator-access-title">
                  Verification Dashboard
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      <div className="verification-content">

        {/* =====================================================
            STATS
        ===================================================== */}

        <div className="verification-stats">

          <div className="verification-stat">

            <div className="stat-icon pending">

              <Clock3 className="h-5 w-5" />

            </div>

            <div>

              <p className="stat-label">
                Pending Review
              </p>

              <p className="stat-value">
                {pendingCount}
              </p>

            </div>

          </div>

          <div className="verification-stat">

            <div className="stat-icon claimed">

              <FileCheck2 className="h-5 w-5" />

            </div>

            <div>

              <p className="stat-label">
                Claimed
              </p>

              <p className="stat-value">
                {claimedCount}
              </p>

            </div>

          </div>

          <div className="verification-stat">

            <div className="stat-icon verified">

              <CheckCircle2 className="h-5 w-5" />

            </div>

            <div>

              <p className="stat-label">
                Verified
              </p>

              <p className="stat-value">
                {verifiedCount}
              </p>

            </div>

          </div>

        </div>

        {/* =====================================================
            FILTERS
        ===================================================== */}

        <div className="verification-filters">

          {(
            [
              ['all', 'All'],

              [
                'documented',
                'Pending Verification',
              ],

              ['verified', 'Verified'],

              ['claimed', 'Claimed'],

              [
                'needs-documentation',
                'Needs Documentation',
              ],
            ] as [Filter, string][]
          ).map(
            ([value, label]) => (

              <button
                key={value}
                type="button"
                onClick={() =>
                  setFilter(value)
                }
                className={`verification-filter ${
                  filter === value
                    ? 'active'
                    : ''
                }`}
              >
                {label}
              </button>

            )
          )}

        </div>

        {/* =====================================================
            CONDITION REPORTS
        ===================================================== */}

        {conditionReports.length > 0 && (

          <section className="verification-submissions">

            <div className="mb-5">

              <div className="flex items-center gap-3">

                <div className="stat-icon pending">

                  <MapPin className="h-5 w-5" />

                </div>

                <div>

                  <h2 className="text-xl font-semibold text-white">
                    Condition Reports
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Review location-verified reports submitted
                    for documented heritage sites.
                  </p>

                </div>

              </div>

            </div>

            {conditionReports.map(
              (report) => {

                const relatedLead =
                  leads.find(
                    (lead) =>
                      lead.id ===
                      report.siteId
                  );

                return (

                  <article
                    key={report.id}
                    className="submission-card"
                  >

                    <div className="submission-layout">

                      <div className="submission-main">

                        <div className="submission-heading">

                          <h2 className="submission-name">
                            {relatedLead?.name ||
                              report.siteId}
                          </h2>

                          <span className="status-badge status-pending">
                            Condition Report
                          </span>

                        </div>

                        <p className="submission-category">
                          {report.issueType}
                        </p>

                        <p className="submission-description">
                          {report.description ||
                            'No additional description provided.'}
                        </p>

                        <div className="submission-meta">

                          <span className="submission-meta-item">

                            <MapPin />

                            GPS Verified

                          </span>

                          <span className="submission-meta-item">

                            Report ID{' '}

                            <strong>
                              {report.id}
                            </strong>

                          </span>

                        </div>

                      </div>

                      <div className="submission-action">

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedReport(
                              report
                            )
                          }
                          className="review-button"
                        >
                          Review Report
                        </button>

                      </div>

                    </div>

                  </article>

                );
              }
            )}

          </section>

        )}

        {/* =====================================================
            HERITAGE SUBMISSIONS
        ===================================================== */}

        <div className="verification-submissions">

          {!loaded ? (

            <div className="verification-empty">

              <p>
                Loading verification submissions...
              </p>

            </div>

          ) : filteredLeads.length === 0 ? (

            <div className="verification-empty">

              <div className="empty-icon">

                <FileCheck2 className="h-6 w-6" />

              </div>

              <h2>
                No submissions found
              </h2>

              <p>
                There are no heritage submissions in this
                category right now.
              </p>

            </div>

          ) : (

            filteredLeads.map(
              (lead) => (

                <article
                  key={lead.id}
                  className="submission-card"
                >

                  <div className="submission-layout">

                    <div className="submission-main">

                      <div className="submission-heading">

                        <h2 className="submission-name">
                          {lead.name}
                        </h2>

                        <StatusBadge
                          status={
                            lead.status
                          }
                        />

                      </div>

                      <p className="submission-category">
                        {lead.category}
                      </p>

                      <p className="submission-description">
                        {lead.description}
                      </p>

                      <div className="submission-meta">

                        <span className="submission-meta-item">

                          <MapPin />

                          {lead.villageOrArea}

                        </span>

                        <span className="submission-meta-item">

                          Submitted by{' '}

                          <strong>
                            {lead.submittedBy}
                          </strong>

                        </span>

                        {lead.assignedContributor && (

                          <span className="submission-meta-item">

                            Contributor:{' '}

                            <strong>
                              {lead.assignedContributor}
                            </strong>

                          </span>

                        )}

                        <span className="submission-meta-item">

                          Submitted{' '}

                          {lead.submittedAt}

                        </span>

                      </div>

                    </div>

                    <div className="submission-action">

                      {lead.status ===
                      'documented' ? (

                        <button
                          type="button"
                          onClick={() =>
                            openReview(
                              lead
                            )
                          }
                          className="review-button"
                        >
                          Review Submission
                        </button>

                      ) : lead.status ===
                        'verified' ? (

                        <div className="verified-state">

                          <CheckCircle2 className="h-4 w-4" />

                          Verified

                        </div>

                      ) : (

                        <div className="not-ready">

                          Not ready for review

                        </div>

                      )}

                    </div>

                  </div>

                </article>

              )
            )

          )}

        </div>

      </div>

      {/* =====================================================
          CONDITION REPORT MODAL
      ===================================================== */}

      {selectedReport && (

        <div className="verification-modal-overlay">

          <div className="verification-modal">

            <div className="verification-modal-header">

              <div className="verification-modal-title-wrap">

                <p className="verification-modal-label">
                  Condition Report Review
                </p>

                <h2 className="verification-modal-title">
                  {selectedReport.issueType}
                </h2>

                <p className="verification-modal-description">
                  Review the reported condition and evidence
                  before acknowledging or resolving it.
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedReport(
                    null
                  )
                }
                className="verification-modal-close"
                aria-label="Close condition report"
                disabled={
                  updatingConditionReport
                }
              >
                <X className="h-5 w-5" />
              </button>

            </div>

            <div className="verification-modal-body">

              {/* REPORT DETAILS */}

              <section className="verification-modal-section">

                <h3 className="verification-section-title">
                  Report Details
                </h3>

                <div className="verification-info-card">

                  <div>

                    <p className="verification-info-label">
                      Issue Type
                    </p>

                    <p className="verification-info-value">
                      {selectedReport.issueType}
                    </p>

                  </div>

                  <div className="verification-description-block">

                    <p className="verification-info-label">
                      Description
                    </p>

                    <p className="verification-info-description">
                      {selectedReport.description ||
                        'No additional description provided.'}
                    </p>

                  </div>

                  <div className="verification-description-block">

                    <p className="verification-info-label">
                      Heritage Site ID
                    </p>

                    <p className="verification-info-description">
                      {selectedReport.siteId}
                    </p>

                  </div>

                </div>

              </section>

              {/* LOCATION */}

              <section className="verification-modal-section">

                <h3 className="verification-section-title">
                  Location Verification
                </h3>

                <div className="verification-info-card">

                  <div className="verification-location">

                    <div className="verification-location-icon">

                      <MapPin className="h-5 w-5" />

                    </div>

                    <div>

                      <p className="verification-info-value">
                        Location verified
                      </p>

                      <p className="verification-info-description">
                        The report passed the location
                        verification check during submission.
                      </p>

                      <p className="text-sm text-emerald-400 mt-2">
                        ✓ GPS location verification passed
                      </p>

                    </div>

                  </div>

                </div>

              </section>

              {/* CONDITION PHOTO */}

              {selectedReport.photoUrl && (

                <section className="verification-modal-section">

                  <h3 className="verification-section-title">
                    Evidence Photo
                  </h3>

                  <div className="verification-info-card">

                    <div className="overflow-hidden rounded-xl border border-blue-500/20 bg-black/20">

                      <img
                        src={
                          selectedReport.photoUrl
                        }
                        alt={`Evidence for ${selectedReport.issueType}`}
                        className="max-h-[420px] w-full object-contain"
                      />

                    </div>

                  </div>

                </section>

              )}

            </div>

            {/* FOOTER */}

            <div className="verification-modal-footer">

              <button
                type="button"
                onClick={() =>
                  closeConditionReport(
                    selectedReport.id
                  )
                }
                disabled={
                  updatingConditionReport
                }
                className="verification-footer-button verification-footer-reject"
              >

                {updatingConditionReport ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}

                Dismiss Report

              </button>

              <button
                type="button"
                onClick={() =>
                  closeConditionReport(
                    selectedReport.id
                  )
                }
                disabled={
                  updatingConditionReport
                }
                className="verification-footer-button verification-footer-approve"
              >

                {updatingConditionReport ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}

                Acknowledge & Resolve

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          HERITAGE LEAD REVIEW MODAL
      ===================================================== */}

      {selectedLead && (

        <div className="verification-modal-overlay">

          <div className="verification-modal">

            <div className="verification-modal-header">

              <div className="verification-modal-title-wrap">

                <p className="verification-modal-label">
                  Moderator Review
                </p>

                <h2 className="verification-modal-title">
                  {selectedLead.name}
                </h2>

                <p className="verification-modal-description">
                  Review the submitted heritage information
                  and evidence before approving it.
                </p>

              </div>

              <button
                type="button"
                onClick={() => {

                  setSelectedLead(
                    null
                  );

                  setRejecting(
                    false
                  );

                  setRejectionReason(
                    ''
                  );

                }}
                className="verification-modal-close"
                aria-label="Close review"
                disabled={updatingLead}
              >

                <X className="h-5 w-5" />

              </button>

            </div>

            <div className="verification-modal-body">

              {/* =================================================
                  HERITAGE INFORMATION
              ================================================= */}

              <section className="verification-modal-section">

                <h3 className="verification-section-title">
                  Heritage Information
                </h3>

                <div className="verification-info-card">

                  <div>

                    <p className="verification-info-label">
                      Category
                    </p>

                    <p className="verification-info-value">
                      {selectedLead.category}
                    </p>

                  </div>

                  <div className="verification-description-block">

                    <p className="verification-info-label">
                      Description
                    </p>

                    <p className="verification-info-description">
                      {selectedLead.description}
                    </p>

                  </div>

                  {selectedLead.historicalInformation && (

                    <div className="verification-description-block">

                      <p className="verification-info-label">
                        Historical / Cultural Information
                      </p>

                      <p className="verification-info-description">
                        {selectedLead.historicalInformation}
                      </p>

                    </div>

                  )}

                </div>

              </section>

              {/* =================================================
                  LOCATION
              ================================================= */}

              <section className="verification-modal-section">

                <h3 className="verification-section-title">
                  Location
                </h3>

                <div className="verification-info-card">

                  <div className="verification-location">

                    <div className="verification-location-icon">

                      <MapPin className="h-5 w-5" />

                    </div>

                    <div>

                      <p className="verification-info-value">
                        {selectedLead.villageOrArea}
                      </p>

                      <p className="verification-info-description">

                        Reported Coordinates:{' '}

                        {selectedLead.approximateLocation[1].toFixed(
                          5
                        )}
                        ,{' '}

                        {selectedLead.approximateLocation[0].toFixed(
                          5
                        )}

                      </p>

                      {selectedLead.verifiedCoordinates && (

                        <p className="verification-info-description">

                          GPS Verified Coordinates:{' '}

                          {selectedLead.verifiedCoordinates[1].toFixed(
                            5
                          )}
                          ,{' '}

                          {selectedLead.verifiedCoordinates[0].toFixed(
                            5
                          )}

                        </p>

                      )}

                      {selectedLead.locationVerified && (

                        <p className="text-sm text-emerald-400 mt-2">

                          ✓ Contributor location verified

                        </p>

                      )}

                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  CONTRIBUTION DETAILS
              ================================================= */}

              <section className="verification-modal-section">

                <h3 className="verification-section-title">
                  Contribution Details
                </h3>

                <div className="verification-grid">

                  <div className="verification-info-card">

                    <p className="verification-info-label">
                      Submitted By
                    </p>

                    <p className="verification-info-value">
                      {selectedLead.submittedBy}
                    </p>

                  </div>

                  <div className="verification-info-card">

                    <p className="verification-info-label">
                      Assigned Contributor
                    </p>

                    <p className="verification-info-value">

                      {selectedLead.assignedContributor ||
                        'Not specified'}

                    </p>

                  </div>

                  <div className="verification-info-card verification-full">

                    <p className="verification-info-label">
                      Submitted
                    </p>

                    <p className="verification-info-value">
                      {selectedLead.submittedAt}
                    </p>

                  </div>

                </div>

              </section>

              {/* =================================================
                  CLOUDINARY EVIDENCE PHOTOS
              ================================================= */}

              {selectedLead.photos &&
                selectedLead.photos.length > 0 && (

                  <section className="verification-modal-section">

                    <h3 className="verification-section-title">

                      Evidence & Photos

                    </h3>

                    <div className="verification-info-card">

                      <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">

                        <ImageIcon className="h-4 w-4" />

                        <span>

                          {selectedLead.photos.length}{' '}

                          evidence photo
                          {selectedLead.photos.length ===
                          1
                            ? ''
                            : 's'}

                        </span>

                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {selectedLead.photos.map(
                          (
                            photo,
                            index
                          ) => (

                            <div
                              key={`${photo}-${index}`}
                              className="overflow-hidden rounded-xl border border-blue-500/20 bg-black/20"
                            >

                              <img
                                src={photo}
                                alt={`Heritage evidence ${index + 1}`}
                                className="h-64 w-full object-cover"
                              />

                              <div className="px-3 py-2 text-xs text-slate-400">

                                Evidence Photo{' '}

                                {index + 1}

                              </div>

                            </div>

                          )
                        )}

                      </div>

                    </div>

                  </section>

                )}

              {/* =================================================
                  NO PHOTOS
              ================================================= */}

              {(!selectedLead.photos ||
                selectedLead.photos.length ===
                  0) && (

                <section className="verification-modal-section">

                  <h3 className="verification-section-title">

                    Evidence & Photos

                  </h3>

                  <div className="verification-info-card">

                    <div className="flex flex-col items-center justify-center py-8 text-center">

                      <ImageIcon className="h-8 w-8 text-slate-500" />

                      <p className="mt-3 text-sm text-slate-400">

                        No evidence photos were uploaded
                        with this contribution.

                      </p>

                    </div>

                  </div>

                </section>

              )}

              {/* =================================================
                  ORAL STORIES
              ================================================= */}

              {selectedLead.oralStories &&
                selectedLead.oralStories.length >
                  0 && (

                  <section className="verification-modal-section">

                    <h3 className="verification-section-title">

                      Local Stories

                    </h3>

                    <div className="verification-info-card">

                      <div className="space-y-4">

                        {selectedLead.oralStories.map(
                          (
                            story,
                            index
                          ) => (

                            <div
                              key={`${story.audioUrl}-${index}`}
                              className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4"
                            >

                              <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">

                                  <Mic className="h-5 w-5" />

                                </div>

                                <div>

                                  <p className="font-semibold text-white">

                                    Local Oral History{' '}

                                    {index + 1}

                                  </p>

                                  <p className="text-sm text-slate-400">

                                    Language:{' '}

                                    {story.language}

                                  </p>

                                </div>

                              </div>

                              <audio
                                controls
                                src={
                                  story.audioUrl
                                }
                                className="mt-4 w-full"
                              />

                            </div>

                          )
                        )}

                      </div>

                    </div>

                  </section>

                )}

              {/* =================================================
                  PENDING MODERATION
              ================================================= */}

              <section className="verification-modal-section">

                <div className="verification-pending-box">

                  <Clock3 />

                  <div>

                    <p className="verification-pending-title">
                      Pending moderator verification
                    </p>

                    <p className="verification-pending-text">
                      This contribution has completed
                      documentation and is waiting for
                      moderator review.
                    </p>

                  </div>

                </div>

              </section>

              {/* =================================================
                  REJECTION REASON
              ================================================= */}

              {rejecting && (

                <section className="verification-rejection">

                  <label htmlFor="rejection-reason">
                    Reason for rejection
                  </label>

                  <textarea
                    id="rejection-reason"
                    value={
                      rejectionReason
                    }
                    onChange={(
                      event
                    ) =>
                      setRejectionReason(
                        event.target.value
                      )
                    }
                    placeholder="Explain what needs to be improved..."
                    rows={4}
                  />

                </section>

              )}

            </div>

            {/* =================================================
                FOOTER
            ================================================= */}

            <div className="verification-modal-footer">

              {!rejecting ? (

                <>

                  <button
                    type="button"
                    onClick={() =>
                      setRejecting(
                        true
                      )
                    }
                    disabled={
                      updatingLead
                    }
                    className="verification-footer-button verification-footer-reject"
                  >

                    <XCircle className="h-4 w-4" />

                    Reject

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      approveLead(
                        selectedLead
                      )
                    }
                    disabled={
                      updatingLead
                    }
                    className="verification-footer-button verification-footer-approve"
                  >

                    {updatingLead ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}

                    {updatingLead
                      ? 'Verifying...'
                      : 'Approve & Verify'}

                  </button>

                </>

              ) : (

                <>

                  <button
                    type="button"
                    onClick={() => {

                      setRejecting(
                        false
                      );

                      setRejectionReason(
                        ''
                      );

                    }}
                    disabled={
                      updatingLead
                    }
                    className="verification-footer-button verification-footer-cancel"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      rejectLead(
                        selectedLead
                      )
                    }
                    disabled={
                      updatingLead
                    }
                    className="verification-footer-button verification-footer-confirm-reject"
                  >

                    {updatingLead ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}

                    {updatingLead
                      ? 'Rejecting...'
                      : 'Reject Submission'}

                  </button>

                </>

              )}

            </div>

          </div>

        </div>

      )}

    </main>
  );
}