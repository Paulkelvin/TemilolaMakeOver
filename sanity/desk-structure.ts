import type { StructureBuilder } from "sanity/structure";
import { TransformationPreview } from "./components/TransformationPreview";

export const deskStructure = (S: StructureBuilder) =>
  S.list()
    .title("Content")
    .items([
      // ── Site Settings (singleton) ──
      S.listItem()
        .title("Site Settings")
        .id("siteSettings")
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId("siteSettings")
            .title("Site Settings")
        ),

      // ── Page Copy (one doc per page) ──
      S.listItem()
        .title("Page Copy")
        .id("pageCopy")
        .child(
          S.list()
            .title("Page Copy")
            .items([
              { id: "pageCopy-home", title: "Home" },
              { id: "pageCopy-about", title: "About" },
              { id: "pageCopy-services", title: "Services" },
              { id: "pageCopy-portfolio", title: "Portfolio" },
              { id: "pageCopy-pricing", title: "Pricing" },
              { id: "pageCopy-book", title: "Book" },
              { id: "pageCopy-transformations", title: "Transformations" },
            ].map(({ id, title }) =>
              S.listItem()
                .title(title)
                .id(id)
                .child(
                  S.document()
                    .schemaType("pageCopy")
                    .documentId(id)
                    .title(title)
                )
            ))
        ),

      S.divider(),

      // ── Services & Pricing ──
      S.listItem()
        .title("Services & Pricing")
        .child(
          S.list()
            .title("Services & Pricing")
            .items([
              S.documentTypeListItem("service").title("Services"),
              S.documentTypeListItem("trainingCourse").title("Training Courses"),
            ])
        ),

      // ── Taxonomy (Styles, Occasions, Wedding Types) ──
      S.listItem()
        .title("Taxonomy")
        .child(
          S.list()
            .title("Taxonomy")
            .items([
              S.documentTypeListItem("makeupStyle").title("Makeup Styles"),
              S.documentTypeListItem("occasion").title("Occasions"),
              S.documentTypeListItem("weddingType").title("Wedding Types"),
              S.documentTypeListItem("topicNode").title("Topic Map"),
            ])
        ),

      // ── Locations & Team ──
      S.listItem()
        .title("Locations & Team")
        .child(
          S.list()
            .title("Locations & Team")
            .items([
              S.documentTypeListItem("location").title("Locations"),
              S.documentTypeListItem("city").title("Cities"),
              S.documentTypeListItem("branch").title("Studio Branches"),
              S.documentTypeListItem("artist").title("Artists"),
            ])
        ),

      // ── Portfolio & Transformations ──
      S.listItem()
        .title("Portfolio & Looks")
        .child(
          S.list()
            .title("Portfolio & Looks")
            .items([
              S.documentTypeListItem("portfolioItem").title("Portfolio Gallery"),
              S.documentTypeListItem("transformation")
                .title("Before & After")
                .child(
                  S.documentTypeList("transformation")
                    .title("Before & After")
                    .child((documentId) =>
                      S.document()
                        .documentId(documentId)
                        .schemaType("transformation")
                        .views([
                          S.view.form(),
                          S.view.component(TransformationPreview).title("Live Preview"),
                        ])
                    )
                ),
            ])
        ),

      // ── Client Feedback ──
      S.listItem()
        .title("Client Feedback")
        .child(
          S.list()
            .title("Client Feedback")
            .items([
              S.documentTypeListItem("testimonial").title("Testimonials"),
              S.documentTypeListItem("whyChooseUs").title("Why Gleam by Temi"),
              S.documentTypeListItem("aboutValue").title("About — Philosophy Cards"),
            ])
        ),

      // ── Bookings & Calendar ──
      S.listItem()
        .title("Bookings & Calendar")
        .child(
          S.list()
            .title("Bookings & Calendar")
            .items([
              S.documentTypeListItem("booking").title("Bookings"),
              S.documentTypeListItem("subscriber").title("Newsletter Subscribers"),
              S.documentTypeListItem("blockedDate").title("Blocked Dates"),
              S.documentTypeListItem("travelZone").title("Travel Zones & Fees"),
            ])
        ),

      // ── Content ──
      S.listItem()
        .title("Blog & Pages")
        .child(
          S.list()
            .title("Blog & Pages")
            .items([
              S.documentTypeListItem("blogPost").title("Blog Posts"),
              S.documentTypeListItem("socialPost").title("Social Posts (homepage)"),
              S.documentTypeListItem("faq").title("FAQs"),
              S.documentTypeListItem("bookingStep").title("Booking Steps"),
            ])
        ),

      S.divider(),

      // ── Shop & Links ──
      S.listItem()
        .title("Shop & Links")
        .child(
          S.list()
            .title("Shop & Links")
            .items([
              S.listItem()
                .title("Page Settings")
                .id("shopPageSettings")
                .child(
                  S.document()
                    .schemaType("shopPageSettings")
                    .documentId("shopPageSettings")
                    .title("Shop Page Settings")
                ),
              S.documentTypeListItem("shopLink").title("Shop Links"),
              S.documentTypeListItem("bioLink").title("Bio Links (/links page)"),
              S.listItem()
                .title("Links Page Settings")
                .id("linksPageSettings")
                .child(
                  S.document()
                    .schemaType("linksPageSettings")
                    .documentId("linksPageSettings")
                    .title("Links Page Settings")
                ),
            ])
        ),

      S.divider(),

      // ── System (Business Command Center) ──
      S.listItem()
        .title("System")
        .child(
          S.list()
            .title("System")
            .items([
              S.listItem()
                .title("Command Center Settings")
                .id("ccSettings")
                .child(
                  S.document()
                    .schemaType("ccSettings")
                    .documentId("ccSettings")
                    .title("Command Center Settings")
                ),
              S.documentTypeListItem("metricSnapshot").title("Metric Snapshots"),
              S.documentTypeListItem("weeklyReview").title("Weekly Business Reviews"),
              S.documentTypeListItem("notification").title("Notifications"),
              S.documentTypeListItem("seoOpportunity")
                .title("SEO Opportunities")
                .child(
                  S.documentTypeList("seoOpportunity")
                    .title("SEO Opportunities")
                    .defaultOrdering([{ field: "scoreBreakdown.totalScore", direction: "desc" }])
                ),
              S.documentTypeListItem("keywordDiscoveryTopic")
                .title("Keyword Discovery")
                .child(
                  S.documentTypeList("keywordDiscoveryTopic")
                    .title("Keyword Discovery")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("topicalAuthorityNode")
                .title("Topical Authority")
                .child(
                  S.documentTypeList("topicalAuthorityNode")
                    .title("Topical Authority")
                    .defaultOrdering([{ field: "authorityScore.totalScore", direction: "desc" }])
                ),
              S.documentTypeListItem("competitorGapTopic")
                .title("Competitor Gaps")
                .child(
                  S.documentTypeList("competitorGapTopic")
                    .title("Competitor Gaps")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("cannibalizationIssue")
                .title("Cannibalization Issues")
                .child(
                  S.documentTypeList("cannibalizationIssue")
                    .title("Cannibalization Issues")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("internalLinkGap")
                .title("Internal Link Gaps")
                .child(
                  S.documentTypeList("internalLinkGap")
                    .title("Internal Link Gaps")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("knowledgeGraphGap")
                .title("Knowledge Graph Gaps")
                .child(
                  S.documentTypeList("knowledgeGraphGap")
                    .title("Knowledge Graph Gaps")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("contentBrief")
                .title("Content Briefs")
                .child(
                  S.documentTypeList("contentBrief")
                    .title("Content Briefs")
                    .defaultOrdering([{ field: "lastComputedAt", direction: "desc" }])
                ),
              S.documentTypeListItem("clusterAuthority")
                .title("Cluster Authority")
                .child(
                  S.documentTypeList("clusterAuthority")
                    .title("Cluster Authority")
                    .defaultOrdering([{ field: "avgAuthorityScore", direction: "asc" }])
                ),
              S.documentTypeListItem("topicNodeSuggestion")
                .title("Topic Suggestions")
                .child(
                  S.documentTypeList("topicNodeSuggestion")
                    .title("Topic Suggestions")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
              S.documentTypeListItem("topicMapWizardProposal")
                .title("Topic Map Wizard Proposals")
                .child(
                  S.documentTypeList("topicMapWizardProposal")
                    .title("Topic Map Wizard Proposals")
                    .defaultOrdering([{ field: "generatedAt", direction: "desc" }])
                ),
              S.documentTypeListItem("editorialObjective")
                .title("Editorial Roadmap")
                .child(
                  S.documentTypeList("editorialObjective")
                    .title("Editorial Roadmap")
                    .defaultOrdering([{ field: "priorityScore", direction: "desc" }])
                ),
            ])
        ),
    ]);
