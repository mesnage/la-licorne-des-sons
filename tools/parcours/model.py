def M(day, kind, title, new=None, model=None, oral=None, words=(), story=(), narr='', q='', a='', foils=(),
      vocab=None, home='', pseudo=None):
    return dict(day=day, kind=kind, title=title, new=new, model=model, oral=oral, words=list(words),
                story=list(story), narr=narr, q=q, a=a, foils=list(foils), vocab=vocab, home=home, pseudo=pseudo)
