const commands = [
[/^(open chrome|chrome kholo|क्रोम खोलो)$/i,'chrome'],
[/^(open calculator|calculator kholo|कैलकुलेटर खोलो)$/i,'calculator'],
[/^(open notepad|notepad kholo|नोटपैड खोलो)$/i,'notepad'],
[/^(open github|github kholo|गिटहब खोलो)$/i,'github'],
[/^(open youtube|youtube kholo|यूट्यूब खोलो)$/i,'youtube']
];
exports.route = text => commands.find(([pattern])=>pattern.test(String(text).trim()))?.[1] ?? null;
