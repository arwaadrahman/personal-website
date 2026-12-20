// Layered architecture drawn from a project's `architecture` record. Plain HTML,
// so it follows the theme, reflows on small screens and reads as a list.
function ArchitectureDiagram({ architecture, title }) {
    const { layers, external = [] } = architecture;

    return (
        <figure className="archDiagram">
            <ol className="archLayers" aria-label={`${title} layers, from interface to storage`}>
                {layers.map((layer) => {
                    const connected = external.filter((item) => item.layer === layer.name);

                    return (
                        <li className="archRow" key={layer.name}>
                            <div className="archLayer">
                                <strong>{layer.name}</strong>
                                <span className="archTech">{layer.technology}</span>
                                <ul>
                                    {layer.responsibilities.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>

                            {connected.length > 0 && (
                                <ul className="archExternal" aria-label={`Connected to ${layer.name}`}>
                                    {connected.map((item) => (
                                        <li key={item.name}>
                                            <strong>{item.name}</strong>
                                            <span>{item.detail}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {layer.link && <p className="archLink">{layer.link}</p>}
                        </li>
                    );
                })}
            </ol>

            <figcaption>{architecture.summary}</figcaption>
        </figure>
    );
}

export default ArchitectureDiagram;
