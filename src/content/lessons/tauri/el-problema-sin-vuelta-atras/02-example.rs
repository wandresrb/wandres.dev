if version_de_la_base > VERSION_QUE_ENTIENDO {
    return Err(Error::BaseDeVersionPosterior);   // y un mensaje que lo explique
}
