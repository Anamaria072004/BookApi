package sena.adso.dao;

import java.util.List;
import sena.adso.model.Book;

public interface BookDAO {
    List<Book> getAll() throws Exception;
    Book getById(int id) throws Exception;
    boolean create(Book book) throws Exception;
    boolean update(Book book) throws Exception;
    boolean delete(int id) throws Exception;
    List<Book> search(String query) throws Exception;
}
