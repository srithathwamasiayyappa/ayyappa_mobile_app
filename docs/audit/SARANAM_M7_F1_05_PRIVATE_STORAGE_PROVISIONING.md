# SARANAM M7-F.1 — 05: Private Storage Provisioning

- **Script Inspected**: `release-candidate/saranam-m7/server-setup/03-private-storage-setup.sh`.
- **Target Path**: `/home/<CPANEL_USER>/saranam_private_docs` (strictly outside `public_html` and backend app root).
- **Subdirectories**: `kyc`, `payment_account`, `payment_evidence`, `refund_evidence`, `dispute_evidence`, `_tmp_scan`, `_quarantine`.
- **Permissions**: `chown -R <CPANEL_USER>:<CPANEL_USER>` and `chmod 700` on base & subdirs (never `chmod 777`).
- **Status**: **PREPARED** (awaiting verified `<CPANEL_USER>` and administrator approval).
