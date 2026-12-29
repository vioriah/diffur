# Original study materials

The site in `dist/` is a snapshot of the published differential equations neuro-map. The two largest downloads in `dist/academy/` have had their embedded images recompressed to fit the GitHub connector's request limit. The PDF retains all 77 pages, text and original image dimensions. The DOCX retains its document XML, layout and image dimensions.

The exact original files are stored as numbered binary parts in this directory.

To reconstruct them on Linux or macOS from the repository root:

```bash
cat original-materials/script.pdf.part-* > script.pdf
cat original-materials/tickets.docx.part-* > tickets.docx
```

On Windows Command Prompt:

```bat
copy /b original-materials\script.pdf.part-00+original-materials\script.pdf.part-01+original-materials\script.pdf.part-02+original-materials\script.pdf.part-03 script.pdf
copy /b original-materials\tickets.docx.part-00+original-materials\tickets.docx.part-01+original-materials\tickets.docx.part-02 tickets.docx
```

Expected SHA-256:

- `script.pdf`: `3e18c54a086533a53468845e072c9af21fbafc5d240cabc22fbe852251413ed4`
- `tickets.docx`: `e703d15ce93e6789d658931315230bf3abac5799e7e8d642970c007aa031d056`
