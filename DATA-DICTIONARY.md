# Data dictionary and evidence policy

The UTF-8 CSV is the source of truth for this catalog. It is public route information, not a list of verified backlinks, email addresses or permission to market. See [source credits](DATA-SOURCES.md) and [upstream registry](SOURCES.md) for reuse terms. Source rows retain their underlying attribution.

| Field | Meaning |
|---|---|
| domain | Normalized hostname used by the catalog. Brand aliases and hosted forms may still require manual deduplication. |
| platform | Publicly reported platform name. |
| submission_url | Source-provided entry or reference URL. **Not necessarily a live submission form.** |
| audience | Broad audience/category. Check each platform's actual scope. |
| free_route | Recorded pricing evidence. "Free route reported" is not a confirmed price or approval; unknown means unknown. |
| badge_condition | Recorded condition for the free route when known. An optional badge is not necessarily a guarantee of a followed link. |
| official_source | Official page or source-provided platform reference. |
| checked_on | Date recorded by the evidence source, not automatically a fresh check by this project. Blank means not recorded. |
| review_status | `official-checked`: an official public page was read. `source-lead`: a third-party lead still requires verification. |
| submission_method | Source-reported submission route, method, or uncertainty. |
| data_source | Provenance and attribution; may include multiple references. |
| channel_id | Stable catalog identifier, normally the normalized domain. |

## Interactive filters

- **Free route reported** includes free editorial/launch options and mixed free/paid offers. It does not mean a free submission is available today.
- **Open form reported** requires a source record that explicitly describes an open form; it is stricter than a reported route. Many genuine forms may be unclassified.
- **No required badge reported** covers explicitly optional or not-required conditions in the record. It does not assert no other requirements. Unconfirmed conditions are separate.
- **Official-source checks** default to the highest evidence tier, but final form acceptance, account needs, moderation, indexing and outbound link attributes are outside this tier.
- Export includes all matched records, not only the displayed page. CSV export prefixes potentially spreadsheet-interpretable formula text with an apostrophe; JSON keeps the original strings. Both retain provenance fields. The full CSV is available separately.

## How to reference this dataset

Use [the repository](https://github.com/daligao/free-website-submission-directory) or [the dated official-source subset](https://daligao.github.io/free-website-submission-directory/official-checks.html). For reproducible research, link to a particular repository commit rather than the moving main branch. Preserve applicable upstream attribution. See [CITATION.cff](CITATION.cff).

Corrections should cite the platform's current public rules, checked date, and the field that needs updating. Report no private details.
